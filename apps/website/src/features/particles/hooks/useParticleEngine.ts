import { useEffect, useRef, type RefObject } from 'react'
import {
  ParticleEngine,
  ParticleRenderer,
  PortraitSampler,
  TextSampler,
  ParticleFactory,
} from '@micro-bots/core'

interface ParticleOptions {
  color?: string
  size?: number
  density?: number
  simulationTrigger?: number
  detailMode?: boolean
}

interface ParticleTarget {
  x: number
  y: number
}

export function useParticleEngine(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  imageRef: RefObject<HTMLImageElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  options: ParticleOptions = {},
): void {
  const {
    color = '#ffffff',
    size = 1,
    density = 1,
    simulationTrigger = 0,
    detailMode = false,
  } = options

  const rendererRef = useRef<ParticleRenderer | null>(null)
  const engineRef = useRef<ParticleEngine | null>(null)

  const portraitParticlesRef = useRef<
    ReturnType<typeof ParticleFactory.createFromPortrait>
  >([])

  const textParticlesRef = useRef<
    ReturnType<typeof ParticleFactory.createFromText>
  >([])

  const imageTargetsRef = useRef<ParticleTarget[]>([])
  const visibleRef = useRef(false)

  useEffect(() => {
    rendererRef.current?.setColor(color)
  }, [color])

  useEffect(() => {
    const canvas = canvasRef.current
    const image = imageRef.current
    const section = sectionRef.current

    if (!canvas || !image || !section) return

    const renderer = new ParticleRenderer(canvas, { color, size })
    rendererRef.current = renderer

    let width = 0
    let height = 0
    let initialized = false
    let imageLoaded = image.complete && image.naturalWidth > 0
    let revealReady = false
    let visible = false
    let revealTimeout: number | undefined

    const engine = new ParticleEngine(() => {
      renderer.clear(width, height)
      renderer.render(engine.getParticles())
    })

    engineRef.current = engine

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = section.clientWidth
      height = section.clientHeight

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)

      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const getImageArea = () => {
      const sectionBounds = section.getBoundingClientRect()
      const imageBounds = image.getBoundingClientRect()

      return {
        x: imageBounds.left - sectionBounds.left,
        y: imageBounds.top - sectionBounds.top,
        width: imageBounds.width,
        height: imageBounds.height,
      }
    }

    const createScatteredParticles = (count: number) => {
      const area = getImageArea()

      const particles = ParticleFactory.createRandomParticles({
        width: area.width,
        height: area.height,
        count,
      })

      for (const particle of particles) {
        particle.x += area.x
        particle.targetX += area.x
        particle.y += area.y
        particle.targetY += area.y
      }

      return particles
    }

    const getTargets = () => {
      const sectionBounds = section.getBoundingClientRect()
      const imageBounds = image.getBoundingClientRect()
      const sampleDensity = Math.max(0.1, density)

      const portraitPoints = PortraitSampler.sample(image, {
        width: imageBounds.width,
        height: imageBounds.height,
        offsetX: imageBounds.left - sectionBounds.left,
        offsetY: imageBounds.top - sectionBounds.top,
        sampleGap: Math.max(1, 3 / sampleDensity),
        brightnessThreshold: 45,
      })

      const textElements = section.querySelectorAll<HTMLElement>(
        '[data-particle-text]',
      )

      const textPoints = Array.from(textElements).flatMap((element) => {
        const bounds = element.getBoundingClientRect()
        const style = window.getComputedStyle(element)

        return TextSampler.sample(element.textContent?.trim() ?? '', {
          width: bounds.width,
          height: bounds.height,
          offsetX: bounds.left - sectionBounds.left,
          offsetY: bounds.top - sectionBounds.top,
          fontSize: Number.parseFloat(style.fontSize),
          fontFamily: style.fontFamily,
          fontWeight: style.fontWeight,
          sampleGap: Math.max(1, 2 / sampleDensity),
        })
      })

      return { portraitPoints, textPoints }
    }

    const buildImageParticles = () => {
      if (!imageLoaded || !revealReady || width <= 0 || height <= 0) return

      const { portraitPoints, textPoints } = getTargets()

      const portraitParticles = ParticleFactory.createFromPortrait(
        portraitPoints,
        width,
        height,
        detailMode,
      )

      const textParticles = ParticleFactory.createFromText(
        textPoints,
        width,
        height,
        1,
      )

      portraitParticlesRef.current = portraitParticles
      textParticlesRef.current = textParticles

      const allParticles = [...portraitParticles, ...textParticles]

      imageTargetsRef.current = allParticles.map((particle) => ({
        x: particle.targetX,
        y: particle.targetY,
      }))

      if (initialized) {
        engine.transitionTo(allParticles)
      } else {
        allParticles.forEach((particle) => engine.addParticle(particle))
        initialized = true
      }

      if (visible) engine.start()
    }

    const buildFallback = () => {
      if (initialized || width <= 0 || height <= 0) return

      const area = getImageArea()
      if (area.width <= 0 || area.height <= 0) return

      const sampleDensity = Math.max(0.1, density)
      const count = Math.max(
        180,
        Math.round((area.width * area.height / 1200) * sampleDensity),
      )

      const particles = createScatteredParticles(count)

      particles.forEach((particle) => engine.addParticle(particle))

      initialized = true

      if (visible) engine.start()
    }

    const scheduleImageReveal = () => {
      if (revealTimeout !== undefined) return

      revealTimeout = window.setTimeout(() => {
        revealTimeout = undefined
        revealReady = true
        buildImageParticles()
      }, 1000)
    }

    const handleImageLoad = () => {
      imageLoaded = true
      scheduleImageReveal()
    }

    const handleImageError = () => {
      imageLoaded = false
    }

    const resizeObserver = new ResizeObserver(() => {
      const previousWidth = width
      const previousHeight = height

      resizeCanvas()
      engine.resize(previousWidth, previousHeight, width, height)

      if (imageLoaded && revealReady) {
        buildImageParticles()
      } else if (!initialized) {
        buildFallback()
      }
    })

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        visibleRef.current = visible

        if (visible) {
          if (!initialized) {
            buildFallback()
          } else {
            engine.start()
          }
        } else {
          engine.stop()
        }
      },
      { threshold: 0.05 },
    )

    image.addEventListener('load', handleImageLoad)
    image.addEventListener('error', handleImageError)

    resizeCanvas()
    resizeObserver.observe(section)
    visibilityObserver.observe(section)

    buildFallback()

    if (imageLoaded) {
      scheduleImageReveal()
    }

    return () => {
      image.removeEventListener('load', handleImageLoad)
      image.removeEventListener('error', handleImageError)

      if (revealTimeout !== undefined) {
        window.clearTimeout(revealTimeout)
      }

      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      engine.stop()
      engine.clear()

      engineRef.current = null
      rendererRef.current = null
      portraitParticlesRef.current = []
      textParticlesRef.current = []
      imageTargetsRef.current = []
      visibleRef.current = false

      renderer.clear(width, height)
    }
  }, [canvasRef, imageRef, sectionRef, size, density, detailMode])

  useEffect(() => {
    if (simulationTrigger === 0) return

    const engine = engineRef.current
    const originalTargets = imageTargetsRef.current

    if (!engine || !originalTargets.length) return

    const image = imageRef.current
    const section = sectionRef.current

    if (!image || !section) return

    const imageBounds = image.getBoundingClientRect()
    const sectionBounds = section.getBoundingClientRect()

    const area = {
      x: imageBounds.left - sectionBounds.left,
      y: imageBounds.top - sectionBounds.top,
      width: imageBounds.width,
      height: imageBounds.height,
    }

    if (area.width <= 0 || area.height <= 0) return

    const loadingTargets = TextSampler.sample('LOADING', {
      width: area.width,
      height: area.height,
      offsetX: area.x,
      offsetY: area.y,
      fontSize: Math.min(48, area.width * 0.13),
      fontFamily: 'Arial, sans-serif',
      fontWeight: '700',
      sampleGap: 2,
    })

    if (!loadingTargets.length) return

    let stopped = false
    let phaseTimeout: number | undefined

    const startSwarmPhase = () => {
      if (stopped) return

      engine.startSwarm(area)

      phaseTimeout = window.setTimeout(() => {
        if (stopped) return

        engine.stopSwarm()
        engine.setTargets(loadingTargets)

        phaseTimeout = window.setTimeout(() => {
          startSwarmPhase()
        }, 1700)
      }, 3800)
    }

    startSwarmPhase()

    return () => {
      stopped = true

      if (phaseTimeout !== undefined) {
        window.clearTimeout(phaseTimeout)
      }

      engine.stopSwarm()
      engine.setTargets(imageTargetsRef.current)

      if (visibleRef.current) engine.start()
    }
  }, [simulationTrigger, imageRef, sectionRef])
}
