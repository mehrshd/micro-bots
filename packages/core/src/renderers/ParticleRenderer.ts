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
    this.size = Math.max(1, options.size ?? 1)
  }

  setColor(color: string): void {
    this.color = color
  }

  setSize(size: number): void {
    this.size = Math.max(1, size)
  }

  clear(width: number, height: number): void {
    this.context.clearRect(0, 0, width, height)
  }

  render(particles: readonly Particle[]): void {
    const context = this.context
    context.fillStyle = this.color

    for (const particle of particles) {
      context.beginPath()
      context.arc(
        particle.x,
        particle.y,
        Math.max(1, particle.radius * this.size),
        0,
        Math.PI * 2,
      )

      context.globalAlpha = particle.opacity
      context.fill()
    }

    context.globalAlpha = 1
  }
}
