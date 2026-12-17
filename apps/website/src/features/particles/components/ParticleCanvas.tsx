import { useRef, type RefObject } from 'react'
import { useParticleEngine } from '../hooks/useParticleEngine'

interface ParticleCanvasProps {
  sectionRef: RefObject<HTMLElement | null>
  imageRef: RefObject<HTMLImageElement | null>
  color?: string
  size?: number
  density?: number
  detailMode?: boolean
  simulationTrigger?: number
}

function ParticleCanvas({
  sectionRef,
  imageRef,
  color = '#ffffff',
  size = 1,
  density = 1,
  detailMode = false,
  simulationTrigger = 0,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useParticleEngine(canvasRef, imageRef, sectionRef, {
    color,
    size,
    density,
    detailMode,
    simulationTrigger,
  })

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}

export default ParticleCanvas
