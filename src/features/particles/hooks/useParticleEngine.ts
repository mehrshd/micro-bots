
import { useEffect, type RefObject } from 'react'
import { ParticleEngine } from '../core/ParticleEngine'
import { ParticleRenderer } from '../core/ParticleRenderer'
import { TextSampler } from '../core/TextSampler'
import { ParticleFactory } from '../utils/ParticleFactory'

export function useParticleEngine(
  canvasRef: RefObject<HTMLCanvasElement | null>,
): void {
  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const renderer = new ParticleRenderer(canvas)

    let width = 0
    let height = 0

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = window.innerWidth
      height = window.innerHeight

      canvas.width = width * dpr
      canvas.height = height * dpr

      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const context = canvas.getContext('2d')
      context?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas()

    const getTextPoints = () => {
      return TextSampler.sample('MICRO BOTS', {
        width,
        height,
        fontSize: Math.min(width * 0.12, 140),
        sampleGap: 6,
      })
    }

    const initialPoints = getTextPoints()

    const particles = ParticleFactory.createRandomParticles({
      width,
      height,
      count: initialPoints.length,
    })

    const engine = new ParticleEngine(() => {
      renderer.clear(width, height)
      renderer.render(engine.getParticles())
    })

    particles.forEach((particle) => {
      engine.addParticle(particle)
    })

    engine.setTargets(initialPoints)

    const handleResize = () => {
      resizeCanvas()

      const newPoints = getTextPoints()
      engine.setTargets(newPoints)

      renderer.clear(width, height)
    }

    window.addEventListener('resize', handleResize)

    engine.start()

    return () => {
      window.removeEventListener('resize', handleResize)
      engine.stop()
      engine.clear()
      renderer.clear(width, height)
    }
  }, [canvasRef])
}
