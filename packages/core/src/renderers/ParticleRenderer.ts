import type { Particle } from '../core/Particle'

export class ParticleRenderer {
  private context: CanvasRenderingContext2D

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Canvas 2D context is not supported')
    }

    this.context = context
  }

  clear(width: number, height: number): void {
    this.context.clearRect(0, 0, width, height)
  }

  render(particles: readonly Particle[]): void {
    const context = this.context

    for (const particle of particles) {
      context.beginPath()
      context.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2,
      )

      context.globalAlpha = particle.opacity
      context.fillStyle = '#ffffff'
      context.fill()
    }

    context.globalAlpha = 1
  }
}