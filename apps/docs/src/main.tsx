import '@avalancheteam1/ui/fonts.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { themeScript } from '@avalancheteam1/ui/theme-toggle'
import { App, readShape, THEME_KEY } from './app'

// Apply the stored theme before the first render to avoid a flash.
// Same code the library's ThemeScript inlines in <head>: stored choice, else the OS setting.
new Function(themeScript(THEME_KEY))()
document.documentElement.dataset.shape = readShape()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
