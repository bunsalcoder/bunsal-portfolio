import {
  faDesktop,
  faGear,
  faImage,
  faMoon,
  faSun,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useOsSettings } from '../../../os/OsSettingsContext'
import type { SettingsSectionId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'

export default function QuickActionsWidget() {
  const { resolvedTheme, setThemePreference, setSettingsSection } =
    useOsSettings()
  const { openApp } = useWindowManager()

  const openSettings = (section: SettingsSectionId) => {
    setSettingsSection(section)
    openApp('appearance')
  }

  const themeTarget = resolvedTheme === 'dark' ? 'light' : 'dark'
  const actions = [
    {
      id: 'dark',
      label: themeTarget === 'dark' ? 'Dark Mode' : 'Light Mode',
      ariaLabel: `Switch to ${themeTarget} mode`,
      active: resolvedTheme === 'dark',
      icon: resolvedTheme === 'dark' ? faSun : faMoon,
      onClick: () => setThemePreference(themeTarget),
    },
    {
      id: 'wallpaper',
      label: 'Wallpaper',
      ariaLabel: 'Open wallpaper settings',
      active: false,
      icon: faImage,
      onClick: () => openSettings('wallpaper'),
    },
    {
      id: 'desktop',
      label: 'Desktop',
      ariaLabel: 'Open desktop settings',
      active: false,
      icon: faDesktop,
      onClick: () => openSettings('desktop'),
    },
    {
      id: 'settings',
      label: 'Settings',
      ariaLabel: 'Open system settings',
      active: false,
      icon: faGear,
      onClick: () => openSettings('appearance'),
    },
  ] as const

  return (
    <div className="glass-widget rounded-[var(--radius-lg)] p-3.5">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={action.onClick}
            aria-label={action.ariaLabel}
            aria-pressed={action.id === 'dark' ? action.active : undefined}
            className={`flex flex-col items-start gap-2 rounded-2xl border px-2.5 py-2.5 text-left transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              action.active
                ? 'border-[color-mix(in_srgb,var(--accent-primary)_35%,var(--border))] bg-[var(--accent-muted)] text-text-primary'
                : 'border-[var(--border)] bg-[var(--surface-secondary)] text-text-secondary hover:text-text-primary'
            }`}
          >
            <FontAwesomeIcon icon={action.icon} className="text-sm" />
            <span className="type-badge font-semibold">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
