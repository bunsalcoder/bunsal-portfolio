import {
  faDesktop,
  faGear,
  faImage,
  faMoon,
  faSun,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { MOTION } from '../../../os/designTokens'
import { useOsSettings } from '../../../os/OsSettingsContext'
import { BRIGHTNESS, type ThemePreference } from '../../../os/types'
import { requestSettingsDetail } from '../../../os/mobileApps'
import { useWindowManager } from '../../../os/WindowManagerContext'

const THEMES: { id: ThemePreference; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'auto', label: 'System' },
]

type MobileControlCenterProps = {
  open: boolean
  onClose: () => void
  onOpenApp: (section?: 'appearance' | 'wallpaper' | 'desktop') => void
}

export default function MobileControlCenter({
  open,
  onClose,
  onOpenApp,
}: MobileControlCenterProps) {
  const {
    themePreference,
    setThemePreference,
    resolvedTheme,
    controls,
    setControl,
    setSettingsSection,
  } = useOsSettings()
  const { openApp } = useWindowManager()
  const reduced = useOsReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, open])

  const openSettings = (section: 'appearance' | 'wallpaper' | 'desktop') => {
    setSettingsSection(section)
    requestSettingsDetail()
    openApp('appearance')
    onOpenApp(section)
    onClose()
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="os-mobile-cc-root"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: MOTION.fast / 1000 }}
        >
          <button
            type="button"
            className="os-mobile-cc-backdrop"
            aria-label="Dismiss Control Center"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Control Center"
            tabIndex={-1}
            className="os-mobile-cc-panel"
            data-os-overlay="true"
            initial={reduced ? false : { y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: -16, opacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: MOTION.smooth / 1000, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <header className="os-mobile-cc-header">
              <p className="os-mobile-cc-eyebrow">Control Center</p>
              <button
                type="button"
                className="os-mobile-cc-close"
                aria-label="Close Control Center"
                onClick={onClose}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </header>

            <section className="os-mobile-cc-card" aria-label="Display">
              <label className="os-mobile-cc-slider">
                <span className="os-mobile-cc-slider-label">
                  <FontAwesomeIcon
                    icon={resolvedTheme === 'dark' ? faMoon : faSun}
                    aria-hidden
                  />
                  Brightness
                  <span className="tabular-nums">{controls.brightness}%</span>
                </span>
                <input
                  type="range"
                  min={BRIGHTNESS.min}
                  max={BRIGHTNESS.max}
                  value={controls.brightness}
                  onChange={(e) =>
                    setControl('brightness', Number(e.target.value))
                  }
                  aria-label="Wallpaper brightness"
                />
              </label>
            </section>

            <section className="os-mobile-cc-card" aria-label="Theme">
              <p className="os-mobile-cc-heading">Appearance</p>
              <div className="os-mobile-cc-theme-grid" role="group">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={themePreference === theme.id}
                    className={`os-mobile-cc-theme${
                      themePreference === theme.id
                        ? ' os-mobile-cc-theme--active'
                        : ''
                    }`}
                    onClick={() => setThemePreference(theme.id)}
                  >
                    {theme.label}
                  </button>
                ))}
              </div>
              <p className="os-mobile-cc-hint">
                Active: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
                {themePreference === 'auto' ? ' (System)' : ''}
              </p>
            </section>

            <section className="os-mobile-cc-card" aria-label="Shortcuts">
              <p className="os-mobile-cc-heading">Shortcuts</p>
              <div className="os-mobile-cc-quick-grid">
                <button
                  type="button"
                  className="os-mobile-cc-quick"
                  onClick={() => openSettings('wallpaper')}
                >
                  <FontAwesomeIcon icon={faImage} aria-hidden />
                  Wallpaper
                </button>
                <button
                  type="button"
                  className="os-mobile-cc-quick"
                  onClick={() => openSettings('desktop')}
                >
                  <FontAwesomeIcon icon={faDesktop} aria-hidden />
                  Desktop
                </button>
                <button
                  type="button"
                  className="os-mobile-cc-quick"
                  onClick={() => openSettings('appearance')}
                >
                  <FontAwesomeIcon icon={faGear} aria-hidden />
                  Settings
                </button>
              </div>
            </section>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
