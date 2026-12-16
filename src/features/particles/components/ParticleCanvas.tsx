
import { useRef } from 'react'
import { useParticleEngine } from '../hooks/useParticleEngine'

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useParticleEngine(canvasRef)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-0"
    />
  )
}

export default ParticleCanvas
