import { Particle } from '../core/Particle'
import { AnimationLoop } from './AnimationLoop'

interface ParticleTarget {
  x: number
  y: number
}

export class ParticleEngine {
  private particles: Particle[] = []
  private animationLoop: AnimationLoop
  private readonly onUpdate: () => void

  constructor(onUpdate: () => void) {
    this.onUpdate = onUpdate

    this.animationLoop = new AnimationLoop((deltaTime) => {
      this.update(deltaTime)
      this.onUpdate()
    })
  }

  addParticle(particle: Particle): void {
    this.particles.push(particle)
  }

  setTargets(targets: readonly ParticleTarget[]): void {
    if (targets.length === 0 || this.particles.length === 0) return

    this.particles.forEach((particle, index) => {
      const target = targets[index % targets.length]
      particle.targetX = target.x
      particle.targetY = target.y
    })
  }

  resize(
    previousWidth: number,
    previousHeight: number,
    width: number,
    height: number,
  ): void {
    if (
      previousWidth <= 0 ||
      previousHeight <= 0 ||
      width <= 0 ||
      height <= 0
    ) return

    const scaleX = width / previousWidth
    const scaleY = height / previousHeight

    for (const particle of this.particles) {
      particle.x *= scaleX
      particle.y *= scaleY
      particle.targetX *= scaleX
      particle.targetY *= scaleY
      particle.velocityX *= scaleX
      particle.velocityY *= scaleY
    }
  }

  update(deltaTime: number): void {
    for (const particle of this.particles) {
      particle.update(deltaTime)
    }
  }

  getParticles(): readonly Particle[] {
    return this.particles
  }

  start(): void {
    this.animationLoop.start()
  }

  stop(): void {
    this.animationLoop.stop()
  }

  clear(): void {
    this.particles = []
  }

  get count(): number {
    return this.particles.length
  }
}
