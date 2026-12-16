import { useSyncExternalStore } from 'react'

type Theme = 'dark' | 'light'

const getTheme = (): Theme =>
  document.documentElement.classList.contains('light')
    ? 'light'
    : 'dark'

const subscribe = (callback: () => void) => {
  const observer = new MutationObserver(callback)

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  return () => observer.disconnect()
}

const getSnapshot = () => getTheme()

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'dark')

  const toggleTheme = () => {
    const nextTheme = getTheme() === 'dark' ? 'light' : 'dark'

    document.documentElement.classList.toggle(
      'light',
      nextTheme === 'light',
    )
  }

  return { theme, toggleTheme }
}
