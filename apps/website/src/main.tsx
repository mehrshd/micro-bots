import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@micro-bots/core/element'
import App from './app/App'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
