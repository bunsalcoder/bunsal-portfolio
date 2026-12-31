import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { THEME_BG } from './os/designTokens'
import './fonts.css'

async function loadOS() {
  const fonts = document.createElement('link')
  fonts.rel = 'stylesheet'
  fonts.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap'
  document.head.append(fonts)
  const pref = localStorage.getItem('os-theme-pref')
  const stored = localStorage.getItem('theme')
  const dark = pref === 'auto'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : (pref ?? stored) === 'dark'
  document.documentElement.classList.toggle('dark', dark)
  document.title = 'BUNSAL OS — Developer Portfolio'
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    'content', dark ? THEME_BG.dark : THEME_BG.light,
  )
  const [app] = await Promise.all([import('./App'), import('./index.css')])
  return app
}

const os = new URLSearchParams(location.search).get('view') === 'os'
const { default: App } = await (os ? loadOS() : import('./island/Portfolio'))
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
