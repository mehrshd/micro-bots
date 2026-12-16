import { useTheme } from '../../hooks/useTheme'

function Header() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="fixed top-0 left-0 z-50 flex w-full items-center justify-between border-b border-foreground/10 bg-background/80 px-8 py-5 backdrop-blur-md">
      <a href="/" className="text-lg font-bold tracking-wider">
        MICRO<span className="text-muted">BOTS</span>
      </a>

      <nav className="flex items-center gap-8 text-sm">
        <a href="#about" className="transition-colors hover:text-muted">
          About
        </a>

        <a href="#projects" className="transition-colors hover:text-muted">
          Projects
        </a>

        <a href="#contact" className="transition-colors hover:text-muted">
          Contact
        </a>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="rounded-full border border-foreground/20 px-4 py-2 transition-colors hover:bg-foreground hover:text-background"
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </nav>
    </header>
  )
}

export default Header