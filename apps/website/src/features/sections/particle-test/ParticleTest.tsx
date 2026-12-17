import { useRef, useState } from 'react'
import ParticleCanvas from '../../particles/components/ParticleCanvas'
import { useTheme } from '../../../hooks/useTheme'

function ParticleTest() {
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const [detailMode, setDetailMode] = useState(false)
  const { theme } = useTheme()

  const isDark = theme === 'dark'
  const imageSrc = '/images/aloki-portrait.webp'

  return (
    <section
      ref={sectionRef}
      className={`relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-24 transition-colors duration-500 ${
        isDark ? 'bg-[#080808] text-white' : 'bg-[#f5f5f5] text-slate-900'
      }`}
    >
      <ParticleCanvas
        sectionRef={sectionRef}
        imageRef={imageRef}
        color={isDark ? '#ffffff' : '#111827'}
        size={1.3}
        density={1.5}
        detailMode={detailMode}
      />

      <img
        src={imageSrc}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-[68%] top-1/2 z-0 h-[min(75vh,600px)] w-[min(65vw,480px)] -translate-x-1/2 -translate-y-1/2 scale-110 object-contain grayscale blur-2xl opacity-20"
      />

      <div className="pointer-events-none absolute left-[5%] top-1/2 z-10 w-[40%] -translate-y-1/2 text-right opacity-0">
        <h2
          data-particle-text
          className="text-5xl font-bold tracking-tight sm:text-7xl"
        >
          ALOKI
        </h2>
      </div>

      <img
        ref={imageRef}
        src={imageSrc}
        alt=""
        className="pointer-events-none absolute left-[68%] top-1/2 z-0 h-[min(75vh,600px)] w-[min(65vw,480px)] -translate-x-1/2 -translate-y-1/2 object-contain opacity-0 grayscale"
      />

      <button
        type="button"
        onClick={() => setDetailMode((current) => !current)}
        aria-pressed={detailMode}
        className={`absolute bottom-8 right-8 z-20 rounded-full border px-4 py-2 text-xs tracking-wide transition ${
          isDark
            ? 'border-white/30 text-white hover:bg-white/10'
            : 'border-black/20 text-slate-900 hover:bg-black/5'
        }`}
      >
        Detail: {detailMode ? 'ON' : 'OFF'}
      </button>
    </section>
  )
}

export default ParticleTest
