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
  } = options

  const rendererRef = useRef<ParticleRenderer | null>(null)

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
    let visible = false

    const engine = new ParticleEngine(() => {
      renderer.clear(width, height)
      renderer.render(engine.getParticles())
    })

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = section.clientWidth
      height = section.clientHeight

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)

      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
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

        return TextSampler.sample(
          element.textContent?.trim() ?? '',
          {
            width: bounds.width,
            height: bounds.height,
            offsetX: bounds.left - sectionBounds.left,
            offsetY: bounds.top - sectionBounds.top,
            fontSize: Number.parseFloat(style.fontSize),
            fontFamily: style.fontFamily,
            fontWeight: style.fontWeight,
            sampleGap: Math.max(1, 2 / sampleDensity),
          },
        )
      })

      return { portraitPoints, textPoints }
    }

    const buildParticles = (rebuild = false) => {
      if (!image.complete || image.naturalWidth === 0) return
      if (width <= 0 || height <= 0) return

      if (rebuild && initialized) {
        engine.stop()
        engine.clear()
        initialized = false
      }

      if (initialized) return

      const { portraitPoints, textPoints } = getTargets()

      const portraitParticles = ParticleFactory.createFromPortrait(
        portraitPoints,
        width,
        height,
      )

      const textParticles = ParticleFactory.createFromText(
        textPoints,
        width,
        height,
        1,
      )

      ;[...portraitParticles, ...textParticles].forEach((particle) => {
        engine.addParticle(particle)
      })

      initialized = true
      renderer.clear(width, height)

      if (visible) engine.start()
    }

    const handleImageLoad = () => buildParticles()

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
      buildParticles(true)
    })

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting

        if (visible) {
          if (!initialized) {
            buildParticles()
          } else {
            engine.start()
          }
        } else {
          engine.stop()
        }
      },
      { threshold: 0.05 },
    )

    resizeCanvas()
    resizeObserver.observe(section)
    visibilityObserver.observe(section)

    if (image.complete) {
      buildParticles()
    } else {
      image.addEventListener('load', handleImageLoad)
    }

    return () => {
      image.removeEventListener('load', handleImageLoad)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      engine.stop()
      engine.clear()
      renderer.clear(width, height)
      rendererRef.current = null
    }
  }, [canvasRef, imageRef, sectionRef, size, density])
}
