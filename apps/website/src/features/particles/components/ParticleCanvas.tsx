
import { useRef, type RefObject } from 'react'
import { useParticleEngine } from '../hooks/useParticleEngine'

interface ParticleCanvasProps {
  sectionRef: RefObject<HTMLElement | null>
  imageRef: RefObject<HTMLImageElement | null>
}

function ParticleCanvas({
  sectionRef,
  imageRef,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useParticleEngine(canvasRef, imageRef, sectionRef)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}

export default ParticleCanvas
