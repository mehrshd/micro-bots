import { useRef } from 'react'
import ParticleCanvas from '../../particles/components/ParticleCanvas'
import { useTheme } from '../../../hooks/useTheme'

function ParticleTest() {
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const { theme } = useTheme()

  const isDark = theme === 'dark'
  const particleColor = isDark ? '#ffffff' : '#111827'

  return (
    <section
      ref={sectionRef}
      className={`relative grid min-h-screen grid-cols-1 items-center gap-12 overflow-hidden px-6 py-24 transition-colors duration-500 sm:px-10 md:px-12 lg:grid-cols-2 lg:px-24 ${
        isDark
          ? 'bg-[#080808] text-[#f5f5f5]'
          : 'bg-[#f5f5f5] text-[#080808]'
      }`}
    >
      <ParticleCanvas
        sectionRef={sectionRef}
        imageRef={imageRef}
        color={particleColor}
        size={1.3}
        density={1.5}
      />

      <div className="relative z-10">
        <p
          data-particle-text
          className="mb-5 text-xs tracking-[0.35em] opacity-60"
        >
          SECOND INSTANCE / 002
        </p>

        <h2
          data-particle-text
          className="text-5xl font-bold tracking-tight sm:text-7xl"
        >
          INDEPENDENT
        </h2>

        <p
          data-particle-text
          className="mt-6 max-w-lg text-base leading-8 opacity-75 sm:text-lg"
        >
          A second particle engine with its own color, size, density,
          visibility and animation lifecycle.
        </p>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-sm">
        <div className="relative aspect-4/5 overflow-hidden">
          <img
            ref={imageRef}
            src="/images/aloki-portrait.webp"
            alt="Particle test portrait"
            className="h-full w-full object-cover opacity-0 grayscale"
          />
        </div>
      </div>
    </section>
  )
}

export default ParticleTest
