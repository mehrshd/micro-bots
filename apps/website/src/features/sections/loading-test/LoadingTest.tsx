import { useRef, useState } from 'react'
import { useTheme } from '../../../hooks/useTheme'
import { useLoadingSwarm } from '../../particles/hooks/useLoadingSwarm'

const sizes = [
  { label: 'S', value: 0.85 },
  { label: 'M', value: 1 },
  { label: 'L', value: 1.1 },
]

function LoadingTest() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(1)

  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const color = isDark ? '#ffffff' : '#111827'

  useLoadingSwarm(canvasRef, sectionRef, { color, size })

  return (
    <section
      ref={sectionRef}
      className={`relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-16 ${
        isDark ? 'bg-[#080808] text-white' : 'bg-[#f5f5f5] text-[#080808]'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 mt-48 flex items-center justify-center gap-3">
        <span className="text-xs opacity-60">Particle size</span>

        <div className="flex items-center gap-1 rounded-full border border-current/20 p-1">
          {sizes.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-label={`Loading particle size ${option.label}`}
              aria-pressed={size === option.value}
              onClick={() => setSize(option.value)}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                size === option.value
                  ? 'bg-current/15 font-bold'
                  : 'opacity-60'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default LoadingTest
