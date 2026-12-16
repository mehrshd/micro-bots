
import { useRef } from 'react'
import ParticleCanvas from '../../particles/components/ParticleCanvas'
import { useTheme } from '../../../hooks/useTheme'

function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const { theme } = useTheme()

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative grid min-h-screen grid-cols-1 items-center gap-10 overflow-hidden px-6 pb-16 pt-28 sm:px-10 md:px-12 lg:grid-cols-2 lg:gap-16 lg:px-24 lg:py-28"
    >
      <ParticleCanvas
        sectionRef={sectionRef}
        imageRef={imageRef}
        color={theme === "dark" ? "#ffffff" : "#111827"}
      />

      <div className="relative z-10 order-2 mx-auto flex w-full max-w-2xl flex-col items-start lg:order-1">
        <p
          data-particle-text
          className="mb-4 text-xs font-medium tracking-[0.35em] text-muted opacity-0"
        >
          HELLO, I'M
        </p>

        <h1
          data-particle-text
          className="text-6xl font-bold tracking-[-0.07em] opacity-0 sm:text-8xl"
        >
          ALOKI
        </h1>

        <h2
          data-particle-text
          className="mt-4 max-w-xl text-base font-medium leading-relaxed tracking-wide opacity-0 sm:text-xl"
        >
          Frontend Developer / Creative Technologist
        </h2>

        <p
          data-particle-text
          className="mt-5 max-w-lg text-sm leading-8 text-muted opacity-0 sm:mt-7 sm:text-base"
        >
          I build interactive experiences, explore new technologies,
          and turn creative ideas into reality.
        </p>

        <div className="relative z-20 mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          <a
            href="#projects"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-foreground px-7 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80"
          >
            VIEW MY WORK
          </a>

          <a
            href="#contact"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-foreground/20 px-7 py-3 text-sm transition-colors hover:bg-foreground hover:text-background"
          >
            LET'S CONNECT
          </a>
        </div>

        <p className="mt-10 text-xs tracking-[0.2em] text-muted sm:mt-14">
          SCROLL TO EXPLORE ↓
        </p>
      </div>

      <div className="relative z-10 order-1 mx-auto w-full max-w-70 sm:max-w-sm lg:order-2 lg:mt-0 lg:max-w-125">
        <div className="relative aspect-4/5 overflow-hidden">
          <img
            ref={imageRef}
            src="/images/aloki-portrait.webp"
            alt="Portrait of Aloki"
            className="h-full w-full object-cover object-center opacity-0 grayscale"
          />
        </div>

        <p className="mt-3 text-right text-[10px] tracking-[0.3em] text-muted sm:mt-4">
          ALOKI — DIGITAL IDENTITY / 001
        </p>
      </div>
    </section>
  )
}

export default Hero
