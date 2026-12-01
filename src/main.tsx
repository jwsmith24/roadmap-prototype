import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@astryxdesign/theme-stone/theme.css'
import '@astryxdesign/theme-stone/fonts.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
