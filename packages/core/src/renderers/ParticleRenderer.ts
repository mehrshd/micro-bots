import type { Particle } from '../core/Particle'

export interface ParticleRendererOptions {
  color?: string
  size?: number
}

export class ParticleRenderer {
  private context: CanvasRenderingContext2D
  private color: string
  private size: number

  constructor(
    canvas: HTMLCanvasElement,
    options: ParticleRendererOptions = {},
  ) {
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Canvas 2D context is not supported')
    }

    this.context = context
    this.color = options.color ?? '#ffffff'
    this.size = Math.max(0.1, options.size ?? 1)
  }

  setColor(color: string): void {
    this.color = color
  }

  setSize(size: number): void {
    this.size = Math.max(0.1, size)
  }

  clear(width: number, height: number): void {
    this.context.clearRect(0, 0, width, height)
  }

  render(particles: readonly Particle[]): void {
    const context = this.context
    const buckets: Particle[][] = Array.from({ length: 8 }, () => [])

    for (const particle of particles) {
      const opacity = Math.max(0, Math.min(1, particle.opacity))
      if (opacity <= 0) continue

      const bucketIndex = Math.min(7, Math.round(opacity * 7))
      buckets[bucketIndex].push(particle)
    }

    context.fillStyle = this.color

    for (let index = 0; index < buckets.length; index++) {
      const bucket = buckets[index]
      if (bucket.length === 0) continue

      context.globalAlpha = index / 7
      context.beginPath()

      for (const particle of bucket) {
        context.moveTo(
          particle.x + Math.max(0.35, particle.radius * this.size),
          particle.y,
        )

        context.arc(
          particle.x,
          particle.y,
          Math.max(0.35, particle.radius * this.size),
          0,
          Math.PI * 2,
        )
      }

      context.fill()
    }

    context.globalAlpha = 1
  }
}
