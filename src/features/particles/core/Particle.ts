
import type { Particle as ParticleData } from '../types/particle'

export class Particle {
  public x: number
  public y: number

  public targetX: number
  public targetY: number

  public velocityX: number
  public velocityY: number

  public radius: number
  public opacity: number

  constructor(data: ParticleData) {
    this.x = data.x
    this.y = data.y

    this.targetX = data.targetX
    this.targetY = data.targetY

    this.velocityX = data.velocityX
    this.velocityY = data.velocityY

    this.radius = data.radius
    this.opacity = data.opacity
  }

  update(deltaTime: number): void {
    const stiffness = 45
    const damping = 12

    const accelerationX = (this.targetX - this.x) * stiffness
    const accelerationY = (this.targetY - this.y) * stiffness

    this.velocityX += accelerationX * deltaTime
    this.velocityY += accelerationY * deltaTime

    const dampingFactor = Math.exp(-damping * deltaTime)

    this.velocityX *= dampingFactor
    this.velocityY *= dampingFactor

    this.x += this.velocityX * deltaTime
    this.y += this.velocityY * deltaTime
  }
}
