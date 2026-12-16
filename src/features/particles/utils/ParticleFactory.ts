
import { Particle } from '../core/Particle'

interface ParticleFactoryOptions {
  width: number
  height: number
  count?: number
}

export class ParticleFactory {
  static createRandomParticles({
    width,
    height,
    count = 500,
  }: ParticleFactoryOptions): Particle[] {
    return Array.from({ length: count }, () => {
      const x = Math.random() * width
      const y = Math.random() * height

      return new Particle({
        x,
        y,
        targetX: Math.random() * width,
        targetY: Math.random() * height,
        velocityX: 0,
        velocityY: 0,
        radius: Math.random() * 1.2 + 0.6,
        opacity: Math.random() * 0.5 + 0.5,
      })
    })
  }
}
