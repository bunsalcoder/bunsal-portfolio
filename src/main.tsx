import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { THEME_BG } from './os/designTokens'
import './index.css'

const pref = localStorage.getItem('os-theme-pref')
const stored = localStorage.getItem('theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const theme =
  pref === 'light' || pref === 'dark'
    ? pref
    : pref === 'auto'
      ? prefersDark
        ? 'dark'
        : 'light'
      : stored === 'light' || stored === 'dark'
        ? stored
        : 'light'
document.documentElement.classList.toggle('dark', theme === 'dark')
const themeColor = document.querySelector('meta[name="theme-color"]')
if (themeColor) {
  themeColor.setAttribute(
    'content',
    theme === 'dark' ? THEME_BG.dark : THEME_BG.light,
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
