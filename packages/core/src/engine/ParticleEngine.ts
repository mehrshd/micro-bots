import { Particle } from '../core/Particle'
import { AnimationLoop } from './AnimationLoop'

interface ParticleTarget {
  x: number
  y: number
}

interface SwarmBounds {
  x: number
  y: number
  width: number
  height: number
}

interface ParticleSnapshot {
  x: number
  y: number
  vx: number
  vy: number
  cellX: number
  cellY: number
}

export class ParticleEngine {
  private particles: Particle[] = []
  private animationLoop: AnimationLoop
  private readonly onUpdate: () => void
  private swarmBounds: SwarmBounds | null = null
  private swarmTime = 0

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

  startSwarm(bounds: SwarmBounds): void {
    this.swarmBounds = bounds
    this.swarmTime = 0

    for (const particle of this.particles) {
      particle.velocityX += (Math.random() - 0.5) * 35
      particle.velocityY += (Math.random() - 0.5) * 35
    }
  }

  stopSwarm(): void {
    this.swarmBounds = null
  }

  transitionTo(nextParticles: readonly Particle[]): void {
    const currentCount = this.particles.length
    const nextCount = nextParticles.length

    for (let index = 0; index < nextCount; index++) {
      const next = nextParticles[index]
      const current = this.particles[index]

      if (!current) {
        this.particles.push(next)
        continue
      }

      current.targetX = next.targetX
      current.targetY = next.targetY
      current.radius = next.radius
      current.opacity = next.opacity
    }

    if (nextCount < currentCount) {
      this.particles.length = nextCount
    }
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
    if (!this.swarmBounds) {
      for (const particle of this.particles) {
        particle.update(deltaTime)
      }
      return
    }

    this.updateSwarm(deltaTime)
  }

  private updateSwarm(deltaTime: number): void {
    const bounds = this.swarmBounds
    const particles = this.particles
    const count = particles.length

    if (!bounds || count === 0) return

    this.swarmTime += deltaTime

    const cellSize = 85
    const columns = Math.max(1, Math.ceil(bounds.width / cellSize) + 1)
    const rows = Math.max(1, Math.ceil(bounds.height / cellSize) + 1)

    const snapshots: ParticleSnapshot[] = new Array(count)
    const grid = new Map<number, number[]>()

    // Build a spatial grid once per frame.
    for (let index = 0; index < count; index++) {
      const particle = particles[index]

      const cellX = Math.max(
        0,
        Math.min(columns - 1, Math.floor((particle.x - bounds.x) / cellSize)),
      )

      const cellY = Math.max(
        0,
        Math.min(rows - 1, Math.floor((particle.y - bounds.y) / cellSize)),
      )

      snapshots[index] = {
        x: particle.x,
        y: particle.y,
        vx: particle.velocityX,
        vy: particle.velocityY,
        cellX,
        cellY,
      }

      const key = cellY * columns + cellX
      let bucket = grid.get(key)

      if (!bucket) {
        bucket = []
        grid.set(key, bucket)
      }

      bucket.push(index)
    }

    const perception = cellSize
    const perceptionSquared = perception * perception
    const separationDistance = 25
    const separationSquared = separationDistance * separationDistance
    const maxSpeed = 95
    const minSpeed = 32

    const centerX =
      bounds.x +
      bounds.width * (0.5 + Math.sin(this.swarmTime * 0.65) * 0.13)

    const centerY =
      bounds.y +
      bounds.height * (0.5 + Math.cos(this.swarmTime * 0.48) * 0.13)

    for (let index = 0; index < count; index++) {
      const particle = particles[index]
      const current = snapshots[index]

      let separationX = 0
      let separationY = 0
      let alignmentX = 0
      let alignmentY = 0
      let cohesionX = 0
      let cohesionY = 0
      let neighbors = 0

      // Only inspect the current cell and its eight neighboring cells.
      for (let offsetY = -1; offsetY <= 1; offsetY++) {
        const cellY = current.cellY + offsetY

        if (cellY < 0 || cellY >= rows) continue

        for (let offsetX = -1; offsetX <= 1; offsetX++) {
          const cellX = current.cellX + offsetX

          if (cellX < 0 || cellX >= columns) continue

          const bucket = grid.get(cellY * columns + cellX)
          if (!bucket) continue

          for (let neighborIndex = 0; neighborIndex < bucket.length; neighborIndex++) {
            const otherIndex = bucket[neighborIndex]
            if (otherIndex === index) continue

            const other = snapshots[otherIndex]
            const dx = other.x - current.x
            const dy = other.y - current.y
            const distanceSquared = dx * dx + dy * dy

            if (distanceSquared > perceptionSquared) continue

            neighbors++
            alignmentX += other.vx
            alignmentY += other.vy
            cohesionX += other.x
            cohesionY += other.y

            if (distanceSquared > 0 && distanceSquared < separationSquared) {
              const inverseDistance = 1 / Math.sqrt(distanceSquared)
              separationX -= dx * inverseDistance
              separationY -= dy * inverseDistance
            }
          }
        }
      }

      let accelerationX = 0
      let accelerationY = 0

      if (neighbors > 0) {
        alignmentX = alignmentX / neighbors - current.vx
        alignmentY = alignmentY / neighbors - current.vy

        cohesionX = cohesionX / neighbors - current.x
        cohesionY = cohesionY / neighbors - current.y

        accelerationX += separationX * 95
        accelerationY += separationY * 95

        accelerationX += alignmentX * 0.75
        accelerationY += alignmentY * 0.75

        accelerationX += cohesionX * 0.32
        accelerationY += cohesionY * 0.32
      }

      accelerationX += (centerX - current.x) * 0.018
      accelerationY += (centerY - current.y) * 0.018

      accelerationX += Math.sin(this.swarmTime * 2.1 + index * 1.7) * 5
      accelerationY += Math.cos(this.swarmTime * 1.8 + index * 1.3) * 5

      particle.velocityX += accelerationX * deltaTime
      particle.velocityY += accelerationY * deltaTime

      const speedSquared =
        particle.velocityX * particle.velocityX +
        particle.velocityY * particle.velocityY

      if (speedSquared > maxSpeed * maxSpeed) {
        const scale = maxSpeed / Math.sqrt(speedSquared)
        particle.velocityX *= scale
        particle.velocityY *= scale
      } else if (speedSquared < minSpeed * minSpeed) {
        const speed = Math.sqrt(speedSquared) || 1
        const scale = minSpeed / speed
        particle.velocityX *= scale
        particle.velocityY *= scale
      }

      particle.x += particle.velocityX * deltaTime
      particle.y += particle.velocityY * deltaTime

      const margin = 18

      if (particle.x < bounds.x + margin) particle.velocityX += 18 * deltaTime
      if (particle.x > bounds.x + bounds.width - margin) {
        particle.velocityX -= 18 * deltaTime
      }
      if (particle.y < bounds.y + margin) particle.velocityY += 18 * deltaTime
      if (particle.y > bounds.y + bounds.height - margin) {
        particle.velocityY -= 18 * deltaTime
      }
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
    this.swarmBounds = null
    this.particles = []
  }

  get count(): number {
    return this.particles.length
  }
}
