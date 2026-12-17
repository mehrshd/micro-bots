import { useEffect, type RefObject } from 'react'
import {
  ParticleEngine,
  ParticleRenderer,
  ParticleFactory,
  TextSampler,
} from '@micro-bots/core'

interface LoadingSwarmOptions {
  color: string
  size: number
}

export function useLoadingSwarm(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  { color, size }: LoadingSwarmOptions,
): void {
  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current

    if (!canvas || !section) return

    let width = 0
    let height = 0
    let visible = false
    let disposed = false
    let phaseTimeout: number | undefined
    let spreadTimeout: number | undefined

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = section.clientWidth
      height = section.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas()
    if (width <= 0 || height <= 0) return

    const renderer = new ParticleRenderer(canvas, { color, size: 1 })

    const engine = new ParticleEngine(() => {
      renderer.clear(width, height)
      renderer.render(engine.getParticles())
    })

    const areaWidth = Math.min(250, width * 0.62)
    const areaHeight = Math.min(90, height * 0.16)

    const area = {
      x: (width - areaWidth) / 2,
      y: Math.max(12, (height - areaHeight) / 2 - 75),
      width: areaWidth,
      height: areaHeight,
    }

    const loadingTargets = TextSampler.sample('LOADING', {
      width: area.width,
      height: area.height,
      offsetX: area.x,
      offsetY: area.y,
      fontSize: 58,
      fontFamily: 'Arial, sans-serif',
      fontWeight: '900',
      sampleGap: 2,
    })

    if (loadingTargets.length === 0) {
      engine.clear()
      return
    }

    const particles = ParticleFactory.createRandomParticles({
      width: area.width,
      height: area.height,
      count: loadingTargets.length,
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
      particle.radius = 1 * size
      particle.opacity = 1
      particle.velocityX = Math.cos(angle) * (22 + Math.random() * 18)
      particle.velocityY = Math.sin(angle) * (22 + Math.random() * 18)

      engine.addParticle(particle)
    })

    const clearTimers = () => {
      if (phaseTimeout !== undefined) {
        window.clearTimeout(phaseTimeout)
        phaseTimeout = undefined
      }
      if (spreadTimeout !== undefined) {
        window.clearTimeout(spreadTimeout)
        spreadTimeout = undefined
      }
    }

    const startSwarm = () => {
      if (!visible || disposed) return

      engine.startSwarm(area)

      phaseTimeout = window.setTimeout(() => {
        if (!visible || disposed) return

        engine.stopSwarm()

        // Remove leftover swarm momentum before forming the letters.
        for (const particle of engine.getParticles()) {
          particle.velocityX = 0
          particle.velocityY = 0
          particle.opacity = 1
        }

        engine.setTargets(loadingTargets)
        phaseTimeout = window.setTimeout(startSwarm, 2200)
      }, 3800)
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting

      if (visible) {
        engine.start()

        if (phaseTimeout === undefined && spreadTimeout === undefined) {
          spreadTimeout = window.setTimeout(() => {
            spreadTimeout = undefined
            startSwarm()
          }, 900)
        }
      } else {
        clearTimers()
        engine.stop()
      }
    }, { threshold: 0.05 })

    const resizeObserver = new ResizeObserver(resizeCanvas)

    visibilityObserver.observe(section)
    resizeObserver.observe(section)

    return () => {
      disposed = true
      clearTimers()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      engine.stop()
      engine.clear()
      renderer.clear(width, height)
    }
  }, [canvasRef, sectionRef, color, size])
}
