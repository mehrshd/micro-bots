export class AnimationLoop {
  private animationId: number | null = null
  private lastFrameTime = 0
  private readonly callback: (deltaTime: number) => void

  constructor(callback: (deltaTime: number) => void) {
    this.callback = callback
  }

  private tick = (timestamp: number): void => {
    const deltaTime = this.lastFrameTime
      ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05)
      : 0

    this.lastFrameTime = timestamp
    this.callback(deltaTime)

    this.animationId = requestAnimationFrame(this.tick)
  }

  start(): void {
    if (this.animationId !== null) return

    this.lastFrameTime = 0
    this.animationId = requestAnimationFrame(this.tick)
  }

  stop(): void {
    if (this.animationId === null) return

    cancelAnimationFrame(this.animationId)
    this.animationId = null
    this.lastFrameTime = 0
  }

  get isRunning(): boolean {
    return this.animationId !== null
  }
}