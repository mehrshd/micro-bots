
import { useEffect, type RefObject } from 'react'
import { ParticleEngine } from '../core/ParticleEngine'
import { ParticleRenderer } from '../core/ParticleRenderer'
import { PortraitSampler } from '../core/PortraitSampler'
import { TextSampler } from '../core/TextSampler'
import { ParticleFactory } from '../utils/ParticleFactory'

export function useParticleEngine(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  imageRef: RefObject<HTMLImageElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const canvas = canvasRef.current
    const image = imageRef.current
    const section = sectionRef.current

    if (!canvas || !image || !section) return

    const renderer = new ParticleRenderer(canvas)

    let width = 0
    let height = 0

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

    const buildParticles = () => {
      if (!image.complete || image.naturalWidth === 0) return

      resizeCanvas()

      const sectionBounds = section.getBoundingClientRect()
      const imageBounds = image.getBoundingClientRect()

      const portraitPoints = PortraitSampler.sample(image, {
        width: imageBounds.width,
        height: imageBounds.height,
        offsetX: imageBounds.left - sectionBounds.left,
        offsetY: imageBounds.top - sectionBounds.top,
        sampleGap: 3,
        brightnessThreshold: 45,
      })

      const textElements = section.querySelectorAll<HTMLElement>(
        '[data-particle-text]',
      )

      const textParticles = Array.from(textElements).flatMap((element) => {
        const bounds = element.getBoundingClientRect()
        const style = window.getComputedStyle(element)
        const fontSize = Number.parseFloat(style.fontSize)

        const sampleGap = fontSize <= 16 ? 1.5 : 1
        const radius = fontSize <= 16 ? 0.55 : 1

        const points = TextSampler.sample(
          element.textContent?.trim() ?? '',
          {
            width: bounds.width,
            height: bounds.height,
            offsetX: bounds.left - sectionBounds.left,
            offsetY: bounds.top - sectionBounds.top,
            fontSize,
            fontFamily: style.fontFamily,
            fontWeight: style.fontWeight,
            sampleGap,
          },
        )

        return ParticleFactory.createFromText(
          points,
          width,
          height,
          radius,
        )
      })

      const particles = [
        ...ParticleFactory.createFromPortrait(
          portraitPoints,
          width,
          height,
        ),
        ...textParticles,
      ]

      engine.clear()

      particles.forEach((particle) => {
        engine.addParticle(particle)
      })

      renderer.clear(width, height)
      engine.start()
    }

    const observer = new ResizeObserver(() => {
      buildParticles()
    })

    observer.observe(section)

    if (image.complete) {
      buildParticles()
    } else {
      image.addEventListener('load', buildParticles)
    }

    return () => {
      image.removeEventListener('load', buildParticles)
      observer.disconnect()

      engine.stop()
      engine.clear()
      renderer.clear(width, height)
    }
  }, [canvasRef, imageRef, sectionRef])
}
