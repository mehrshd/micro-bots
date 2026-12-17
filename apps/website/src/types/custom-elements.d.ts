import type { HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'micro-bot': HTMLAttributes<HTMLElement> & {
        color?: string
        size?: string | number
        density?: string | number
        detail?: string
        mode?: 'loading'
        'sample-gap'?: string | number
        'brightness-threshold'?: string | number
        'simulation-trigger'?: string | number
        width?: string | number
        height?: string | number
      }
    }
  }
}
