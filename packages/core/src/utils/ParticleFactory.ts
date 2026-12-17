import { Particle } from '../core/Particle'
import type { PortraitSamplePoint } from '../samplers/PortraitSampler'
import type { TextSamplePoint } from '../samplers/TextSampler'

export interface ParticleFactoryOptions {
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

  static createFromPortrait(
    points: readonly PortraitSamplePoint[],
    width: number,
    height: number,
    detailMode = false,
  ): Particle[] {
    return points.map((point) => {
      const brightness = point.brightness

      return new Particle({
        x: Math.random() * width,
        y: Math.random() * height,
        targetX: point.x,
        targetY: point.y,
        velocityX: 0,
        velocityY: 0,
        radius: detailMode
          ? 0.45 + brightness * 0.9
          : 0.7 + brightness * 1.3,
        opacity: detailMode
          ? 0.18 + brightness * 0.82
          : 0.4 + brightness * 0.6,
      })
    })
  }

  static createFromText(
    points: readonly TextSamplePoint[],
    width: number,
    height: number,
    radius = 1,
  ): Particle[] {
    return points.map((point) => {
      return new Particle({
        x: Math.random() * width,
        y: Math.random() * height,
        targetX: point.x,
        targetY: point.y,
        velocityX: 0,
        velocityY: 0,
        radius,
        opacity: 1,
      })
    })
  }
}
