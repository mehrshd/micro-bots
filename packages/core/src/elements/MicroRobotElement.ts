import { Particle } from '../core/Particle'
import { ParticleEngine } from '../engine/ParticleEngine'
import { ParticleRenderer } from '../renderers/ParticleRenderer'
import { PortraitSampler } from '../samplers/PortraitSampler'
import { TextSampler, type TextSamplePoint } from '../samplers/TextSampler'
import { ParticleFactory } from '../utils/ParticleFactory'

const observedAttributes = [
  'color',
  'size',
  'detail',
  'sample-gap',
  'density',
  'brightness-threshold',
  'width',
  'height',
  'mode',
  'simulation-trigger',
]

type Bounds = {
  x: number
  y: number
  width: number
  height: number
}

export class MicroRobotElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return observedAttributes
  }

  private canvas: HTMLCanvasElement
  private contentSlot: HTMLSlotElement
  private renderer: ParticleRenderer
  private engine: ParticleEngine

  private resizeObserver: ResizeObserver | null = null
  private intersectionObserver: IntersectionObserver | null = null
  private mutationObserver: MutationObserver | null = null

  private currentWidth = 0
  private currentHeight = 0
  private visible = false
  private connected = false

  private baseParticles: Particle[] = []
  private portraitParticleStartIndex = 0
  private portraitParticleCount = 0
  private portraitBrightness: number[] = []

  private imageCleanups: Array<() => void> = []
  private timers: number[] = []
  private revision = 0
  private revealReady = false

  private loadingInitialized = false
  private loadingBounds: Bounds | null = null
  private loadingTargets: TextSamplePoint[] = []

  constructor() {
    super()

    const shadow = this.attachShadow({ mode: 'open' })
    const style = document.createElement('style')

    style.textContent = `
      :host {
        display: block;
        position: relative;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        box-sizing: border-box;
        overflow: hidden;
        isolation: isolate;
      }

      canvas {
        position: absolute;
        inset: 0;
        z-index: 1;
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }

      slot {
        display: contents;
      }
    `

    this.canvas = document.createElement('canvas')
    this.canvas.setAttribute('aria-hidden', 'true')

    this.contentSlot = document.createElement('slot')
    this.contentSlot.addEventListener('slotchange', this.handleSlotChange)

    shadow.append(style, this.canvas, this.contentSlot)

    this.renderer = new ParticleRenderer(this.canvas, {
      color: this.getAttribute('color') ?? '#ffffff',
      size: this.numberAttribute('size', 1),
    })

    this.engine = new ParticleEngine(() => {
      this.renderer.clear(this.currentWidth, this.currentHeight)
      this.renderer.render(this.engine.getParticles())
    })
  }

  connectedCallback(): void {
    this.connected = true
    this.applyDimensions()

    this.resizeObserver = new ResizeObserver(() => {
      const rect = this.getBoundingClientRect()

      if (!this.resizeTo(rect.width, rect.height)) return

      if (this.getAttribute('mode') === 'loading') {
        this.resetLoadingScene()
        if (this.visible) this.initializeLoadingScene(true)
      } else {
        this.refreshScene(true)
      }
    })

    this.resizeObserver.observe(this)

    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        this.visible = Boolean(entry?.isIntersecting)

        if (!this.visible) {
          this.engine.stop()
          this.clearTimers()
          this.engine.stopSwarm()
          return
        }

        this.engine.start()

        if (this.getAttribute('mode') === 'loading') {
          this.initializeLoadingScene(true)
        } else if (!this.revealReady) {
          this.refreshScene()
        }
      },
      { threshold: 0.05 },
    )

    this.intersectionObserver.observe(this)

    this.mutationObserver = new MutationObserver((records) => {
      const sourceChanged = records.some(
        (record) =>
          record.type === 'attributes' && record.attributeName === 'src',
      )

      if (sourceChanged) {
        this.revealReady = false
        this.revision++
      }

      if (this.getAttribute('mode') !== 'loading') {
        this.refreshScene()
      }
    })

    this.mutationObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['src', 'data-particle-image', 'data-particle-text'],
    })

    const rect = this.getBoundingClientRect()
    this.resizeTo(rect.width, rect.height)
    this.refreshScene()
  }

  disconnectedCallback(): void {
    this.connected = false
    this.revision++

    this.clearTimers()
    this.clearImageListeners()

    this.resizeObserver?.disconnect()
    this.intersectionObserver?.disconnect()
    this.mutationObserver?.disconnect()

    this.resizeObserver = null
    this.intersectionObserver = null
    this.mutationObserver = null

    this.engine.stop()
    this.engine.stopSwarm()
    this.engine.clear()

    this.baseParticles = []
    this.portraitParticleStartIndex = 0
    this.portraitParticleCount = 0
    this.portraitBrightness = []

    this.loadingInitialized = false
    this.loadingTargets = []
    this.loadingBounds = null
    this.revealReady = false
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue || !this.isConnected) return

    if (name === 'width' || name === 'height') {
      this.applyDimensions()

      const rect = this.getBoundingClientRect()
      if (this.resizeTo(rect.width, rect.height)) {
        this.refreshScene(true)
      }
      return
    }

    if (name === 'color') {
      this.renderer.setColor(newValue ?? '#ffffff')
      return
    }

    if (name === 'size') {
      this.renderer.setSize(this.numberAttribute('size', 1))
      return
    }

    if (name === 'detail') {
      this.updateDetail()
      return
    }

    if (name === 'simulation-trigger') {
      this.runSimulation()
      return
    }

    if (name === 'mode') {
      this.clearTimers()
      this.engine.stopSwarm()
      this.engine.clear()

      this.baseParticles = []
      this.portraitParticleStartIndex = 0
      this.portraitParticleCount = 0
      this.portraitBrightness = []
      this.revealReady = false

      if (newValue === 'loading') {
        this.loadingInitialized = false
        if (this.visible) this.initializeLoadingScene(true)
      } else {
        this.loadingInitialized = false
        this.loadingTargets = []
        this.loadingBounds = null
        this.refreshScene()
      }
      return
    }

    this.refreshScene()
  }

  private handleSlotChange = (): void => {
    this.refreshScene()
  }

  private applyDimensions(): void {
    for (const name of ['width', 'height']) {
      const value = this.getAttribute(name)

      if (value === null) {
        this.style.removeProperty(name)
      } else {
        this.style.setProperty(
          name,
          /^-?\d+(\.\d+)?$/.test(value.trim()) ? `${value}px` : value,
        )
      }
    }
  }

  private numberAttribute(name: string, fallback: number): number {
    const value = Number(this.getAttribute(name))
    return Number.isFinite(value) && value > 0 ? value : fallback
  }

  private resizeTo(width: number, height: number): boolean {
    if (width <= 0 || height <= 0) return false

    if (
      Math.abs(width - this.currentWidth) < 0.5 &&
      Math.abs(height - this.currentHeight) < 0.5
    ) {
      return false
    }

    const previousWidth = this.currentWidth
    const previousHeight = this.currentHeight
    const ratio = Math.min(window.devicePixelRatio || 1, 2)

    this.canvas.width = Math.round(width * ratio)
    this.canvas.height = Math.round(height * ratio)
    this.canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0)

    this.currentWidth = width
    this.currentHeight = height

    if (previousWidth > 0 && previousHeight > 0) {
      this.engine.resize(previousWidth, previousHeight, width, height)
    }

    return true
  }

  private clearTimers(): void {
    this.timers.forEach((timer) => window.clearTimeout(timer))
    this.timers = []
  }

  private addTimer(
    callback: () => void,
    delay: number,
    requireVisible = true,
  ): void {
    const timer = window.setTimeout(() => {
      this.timers = this.timers.filter((item) => item !== timer)

      if (!this.connected) return
      if (requireVisible && !this.visible) return

      callback()
    }, delay)

    this.timers.push(timer)
  }

  private clearImageListeners(): void {
    this.imageCleanups.forEach((cleanup) => cleanup())
    this.imageCleanups = []
  }

  private getImages(): HTMLImageElement[] {
    return Array.from(
      this.querySelectorAll<HTMLImageElement>('img[data-particle-image]'),
    )
  }

  private refreshScene(reform = false): void {
    if (
      !this.connected ||
      this.currentWidth <= 0 ||
      this.currentHeight <= 0 ||
      this.getAttribute('mode') === 'loading'
    ) {
      return
    }

    const revision = ++this.revision

    this.clearTimers()
    this.clearImageListeners()

    const images = this.getImages()
    const textParticles = this.buildTextParticles()

    if (images.length === 0) {
      this.revealReady = true
      this.portraitParticleStartIndex = textParticles.length
      this.portraitParticleCount = 0
      this.portraitBrightness = []
      this.applyParticles(textParticles, reform)
      return
    }

    const allImagesComplete = images.every((image) => image.complete)

    if (this.revealReady && allImagesComplete) {
      this.applyParticles(this.buildTargets(true), reform)
      return
    }

    const fallbackParticles = this.buildFallbackParticles()

    this.portraitParticleStartIndex = textParticles.length
    this.portraitParticleCount = 0
    this.portraitBrightness = []

    this.applyParticles(
      [...textParticles, ...fallbackParticles],
      reform,
    )

    if (!allImagesComplete) {
      this.waitForImages(images, revision)
      return
    }

    this.scheduleReveal(revision, reform)
  }

  private waitForImages(
    images: HTMLImageElement[],
    revision: number,
  ): void {
    const check = () => {
      if (revision !== this.revision || !this.connected) return
      if (images.some((image) => !image.complete)) return

      this.clearImageListeners()
      this.scheduleReveal(revision)
    }

    images.forEach((image) => {
      if (image.complete) return

      const onLoad = () => check()
      const onError = () => check()

      image.addEventListener('load', onLoad)
      image.addEventListener('error', onError)

      this.imageCleanups.push(() => {
        image.removeEventListener('load', onLoad)
        image.removeEventListener('error', onError)
      })
    })
  }

  private scheduleReveal(
    revision: number,
    reform = false,
  ): void {
    this.addTimer(() => {
      if (revision !== this.revision) return

      this.revealReady = true
      this.applyParticles(this.buildTargets(true, true), reform)
    }, 1000, false)
  }

  private getBounds(element: Element): Bounds {
    const rect = element.getBoundingClientRect()
    const host = this.getBoundingClientRect()

    return {
      x: rect.left - host.left,
      y: rect.top - host.top,
      width: rect.width,
      height: rect.height,
    }
  }

  private buildFallbackParticles(): Particle[] {
    const density = this.numberAttribute('density', 1)
    const particles: Particle[] = []

    this.getImages().forEach((image) => {
      const bounds = this.getBounds(image)
      if (bounds.width <= 0 || bounds.height <= 0) return

      const count = Math.max(
        180,
        Math.round((bounds.width * bounds.height / 1200) * density),
      )

      const scattered = ParticleFactory.createRandomParticles({
        width: bounds.width,
        height: bounds.height,
        count,
      })

      scattered.forEach((particle) => {
        particle.x += bounds.x
        particle.y += bounds.y
        particle.targetX = particle.x
        particle.targetY = particle.y
        particle.opacity = 1
      })

      particles.push(...scattered)
    })

    return particles
  }

  private buildTextParticles(): Particle[] {
    const density = this.numberAttribute('density', 1)
    const particles: Particle[] = []

    const textElements = Array.from(
      this.querySelectorAll<HTMLElement>('[data-particle-text]'),
    )

    textElements.forEach((element) => {
      const bounds = this.getBounds(element)
      const text = element.innerText || element.textContent || ''
      const style = getComputedStyle(element)

      if (!text.trim() || bounds.width <= 0 || bounds.height <= 0) return

      try {
        const points = TextSampler.sample(text, {
          width: bounds.width,
          height: bounds.height,
          offsetX: bounds.x,
          offsetY: bounds.y,
          fontSize: Number.parseFloat(style.fontSize) || 32,
          fontFamily: style.fontFamily,
          fontWeight: style.fontWeight,
          sampleGap: Math.max(2, 2 / density),
        })

        particles.push(
          ...ParticleFactory.createFromText(
            points,
            this.currentWidth,
            this.currentHeight,
            1,
          ),
        )
      } catch (error) {
        console.warn('[micro-bot] Unable to sample text:', error)
      }
    })

    return particles
  }

  private buildImageParticles(fallbackErrors: boolean): Particle[] {
    const density = this.numberAttribute('density', 1)
    const sampleGap = Math.max(
      2,
      this.numberAttribute('sample-gap', 3) / density,
    )
    const detail = this.hasAttribute('detail')

    const particles: Particle[] = []
    const brightnessValues: number[] = []

    this.getImages().forEach((image) => {
      const bounds = this.getBounds(image)
      if (bounds.width <= 0 || bounds.height <= 0) return

      if (!image.complete || image.naturalWidth === 0) {
        if (fallbackErrors) {
          const count = Math.max(
            180,
            Math.round((bounds.width * bounds.height / 1200) * density),
          )

          const scattered = ParticleFactory.createRandomParticles({
            width: bounds.width,
            height: bounds.height,
            count,
          })

          scattered.forEach((particle) => {
            particle.x += bounds.x
            particle.y += bounds.y
            particle.targetX = particle.x
            particle.targetY = particle.y
          })

          particles.push(...scattered)
        }
        return
      }

      try {
        const fit = getComputedStyle(image).objectFit
        let sampleWidth = bounds.width
        let sampleHeight = bounds.height
        let offsetX = bounds.x
        let offsetY = bounds.y

        if (fit === 'contain') {
          const scale = Math.min(
            bounds.width / image.naturalWidth,
            bounds.height / image.naturalHeight,
          )

          sampleWidth = image.naturalWidth * scale
          sampleHeight = image.naturalHeight * scale
          offsetX += (bounds.width - sampleWidth) / 2
          offsetY += (bounds.height - sampleHeight) / 2
        }

        const points = PortraitSampler.sample(image, {
          width: sampleWidth,
          height: sampleHeight,
          offsetX,
          offsetY,
          sampleGap,
          brightnessThreshold: this.numberAttribute(
            'brightness-threshold',
            45,
          ),
        })

        particles.push(
          ...ParticleFactory.createFromPortrait(
            points,
            this.currentWidth,
            this.currentHeight,
            detail,
          ),
        )

        brightnessValues.push(
          ...points.map((point) => point.brightness),
        )
      } catch (error) {
        console.warn('[micro-bot] Unable to sample image:', error)
      }
    })

    this.portraitParticleCount = brightnessValues.length
    this.portraitBrightness = brightnessValues

    return particles
  }

  private buildTargets(
    fallbackErrors: boolean,
    seedImageFromFallback = false,
  ): Particle[] {
    const textParticles = this.buildTextParticles()
    const imageParticles = this.buildImageParticles(fallbackErrors)

    if (seedImageFromFallback) {
      const existingParticles = this.engine.getParticles()
      const fallbackStart = textParticles.length
      const fallbackCount = existingParticles.length - fallbackStart

      if (fallbackCount > 0) {
        for (let index = 0; index < imageParticles.length; index++) {
          const source =
            existingParticles[fallbackStart + (index % fallbackCount)]

          imageParticles[index].x =
            source.x + (Math.random() - 0.5) * 4
          imageParticles[index].y =
            source.y + (Math.random() - 0.5) * 4
        }
      }
    }

    this.portraitParticleStartIndex = textParticles.length

    return [...textParticles, ...imageParticles]
  }

  private cloneParticles(particles: readonly Particle[]): Particle[] {
    return particles.map(
      (particle) =>
        new Particle({
          x: particle.x,
          y: particle.y,
          targetX: particle.targetX,
          targetY: particle.targetY,
          velocityX: particle.velocityX,
          velocityY: particle.velocityY,
          radius: particle.radius,
          opacity: particle.opacity,
        }),
    )
  }

  private applyParticles(
    particles: Particle[],
    reform = false,
  ): void {
    if (particles.length === 0) {
      this.baseParticles = []
      this.portraitParticleStartIndex = 0
      this.portraitParticleCount = 0
      this.portraitBrightness = []
      this.engine.clear()
      return
    }

    this.baseParticles = this.cloneParticles(particles)

    if (this.engine.count > 0) {
      if (reform) {
        for (const particle of this.engine.getParticles()) {
          particle.x = Math.random() * this.currentWidth
          particle.y = Math.random() * this.currentHeight
          particle.velocityX = 0
          particle.velocityY = 0
        }
      }

      this.engine.transitionTo(particles)
    } else {
      particles.forEach((particle) => this.engine.addParticle(particle))
    }

    this.engine.stopSwarm()

    if (this.visible) this.engine.start()
  }

  private updateDetail(): void {
    const detail = this.hasAttribute('detail')

    const update = (particles: readonly Particle[]) => {
      const count = Math.min(
        this.portraitParticleCount,
        particles.length - this.portraitParticleStartIndex,
        this.portraitBrightness.length,
      )

      for (let index = 0; index < count; index++) {
        const brightness = this.portraitBrightness[index]
        const particle = particles[this.portraitParticleStartIndex + index]

        particle.radius = detail
          ? 0.45 + brightness * 0.9
          : 0.7 + brightness * 1.3

        particle.opacity = detail
          ? 0.18 + brightness * 0.82
          : 0.4 + brightness * 0.6
      }
    }

    update(this.engine.getParticles())
    update(this.baseParticles)
  }

  private getLoadingArea(bounds: Bounds): Bounds {
    const width = Math.min(250, bounds.width * 0.62)
    const height = Math.min(90, bounds.height * 0.16)

    return {
      x: bounds.x + (bounds.width - width) / 2,
      y: bounds.y + Math.max(12, (bounds.height - height) / 2 - 75),
      width,
      height,
    }
  }

  private getLoadingTargets(bounds: Bounds): TextSamplePoint[] {
    const area = this.getLoadingArea(bounds)

    return TextSampler.sample('LOADING', {
      width: area.width,
      height: area.height,
      offsetX: area.x,
      offsetY: area.y,
      fontSize: 58,
      fontFamily: 'Arial, sans-serif',
      fontWeight: '900',
      sampleGap: 2,
    })
  }

  private resetLoadingScene(): void {
    this.clearTimers()
    this.engine.stopSwarm()
    this.engine.clear()

    this.loadingInitialized = false
    this.loadingTargets = []
    this.loadingBounds = null
  }

  private initializeLoadingScene(delayStart: boolean): void {
    if (
      !this.visible ||
      !this.connected ||
      this.getAttribute('mode') !== 'loading' ||
      this.currentWidth <= 0 ||
      this.currentHeight <= 0
    ) {
      return
    }

    if (!this.loadingInitialized) {
      const bounds: Bounds = {
        x: 0,
        y: 0,
        width: this.currentWidth,
        height: this.currentHeight,
      }

      const area = this.getLoadingArea(bounds)
      const targets = this.getLoadingTargets(bounds)

      if (targets.length === 0) return

      this.loadingBounds = area
      this.loadingTargets = targets

      const particles = ParticleFactory.createRandomParticles({
        width: area.width,
        height: area.height,
        count: targets.length,
      })

      const centerX = area.x + area.width / 2
      const centerY = area.y + area.height / 2

      particles.forEach((particle) => {
        const angle = Math.random() * Math.PI * 2
        const spread = 3 + Math.random() * 6

        particle.x = centerX + Math.cos(angle) * spread
        particle.y = centerY + Math.sin(angle) * spread
        particle.targetX = particle.x
        particle.targetY = particle.y
        particle.radius = this.numberAttribute('size', 1)
        particle.opacity = 1
        particle.velocityX = Math.cos(angle) * (22 + Math.random() * 18)
        particle.velocityY = Math.sin(angle) * (22 + Math.random() * 18)

        this.engine.addParticle(particle)
      })

      this.loadingInitialized = true
    }

    this.engine.start()

    if (delayStart) {
      this.addTimer(() => this.startLoadingSwarm(), 900)
    } else {
      this.startLoadingSwarm()
    }
  }

  private startLoadingSwarm(): void {
    if (
      !this.visible ||
      !this.connected ||
      !this.loadingBounds ||
      this.getAttribute('mode') !== 'loading'
    ) {
      return
    }

    this.engine.startSwarm(this.loadingBounds)

    this.addTimer(() => {
      this.engine.stopSwarm()

      for (const particle of this.engine.getParticles()) {
        particle.velocityX = 0
        particle.velocityY = 0
        particle.opacity = 1
      }

      this.engine.setTargets(this.loadingTargets)

      this.addTimer(() => {
        this.startLoadingSwarm()
      }, 4000)
    }, 3800)
  }

  private getSimulationTargets(bounds: Bounds): TextSamplePoint[] {
    const fontSize = Math.min(48, bounds.width * 0.13)

    return TextSampler.sample('LOADING', {
      width: bounds.width,
      height: bounds.height,
      offsetX: bounds.x,
      offsetY: bounds.y,
      fontSize,
      fontFamily: 'Arial, sans-serif',
      fontWeight: '700',
      sampleGap: 2,
    })
  }

  private runSimulation(): void {
    if (
      !this.visible ||
      this.getAttribute('mode') === 'loading' ||
      this.baseParticles.length === 0
    ) {
      return
    }

    this.clearTimers()

    const image = this.getImages()[0]
    const bounds = image
      ? this.getBounds(image)
      : {
          x: 0,
          y: 0,
          width: this.currentWidth,
          height: this.currentHeight,
        }

    if (bounds.width <= 0 || bounds.height <= 0) return

    const originalTargets = this.cloneParticles(this.baseParticles)
    const loadingTargets = this.getSimulationTargets(bounds)

    if (loadingTargets.length === 0) return

    this.engine.start()
    this.engine.startSwarm(bounds)

    this.addTimer(() => {
      this.engine.stopSwarm()
      this.engine.setTargets(loadingTargets)

      this.addTimer(() => {
        this.engine.transitionTo(originalTargets)
      }, 1700)
    }, 3800)
  }
}

if (
  typeof customElements !== 'undefined' &&
  !customElements.get('micro-bot')
) {
  customElements.define('micro-bot', MicroRobotElement)
}
