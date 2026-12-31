import { faGear } from '@fortawesome/free-solid-svg-icons'
import { useOsSettings } from '../../../os/OsSettingsContext'
import { type ThemePreference } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import UiIcon from '../icons/UiIcon'

const THEMES: { id: ThemePreference; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'auto', label: 'System' },
]

export default function ControlCenterWidget() {
  const {
    resolvedTheme,
    themePreference,
    setThemePreference,
    setSettingsSection,
  } = useOsSettings()
  const { openApp } = useWindowManager()

  return (
    <div className="control-center-widget glass-widget space-y-3 rounded-[var(--radius-lg)] p-3.5">
      <p className="type-badge font-semibold tracking-wide text-text-soft uppercase">
        Quick Controls
      </p>

      <div>
        <div
          className="control-center-theme-grid"
          role="group"
          aria-label="Theme"
        >
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={themePreference === theme.id}
              onClick={(event) => setThemePreference(theme.id, event)}
              className={`control-center-theme-btn ${
                themePreference === theme.id
                  ? 'control-center-theme-btn--active'
                  : ''
              }`}
            >
              {theme.label}
            </button>
          ))}
        </div>
        <p className="type-badge mt-2 text-text-soft">
          Active: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
          {themePreference === 'auto' ? ' (System)' : ''}
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          setSettingsSection('appearance')
          openApp('appearance')
        }}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 type-label font-medium text-text-secondary transition-colors duration-[var(--duration-fast)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
      >
        <UiIcon icon={faGear} size="sm" />
        System Settings
      </button>
    </div>
  )
}
