import {
  faDesktop,
  faGear,
  faImage,
  faMoon,
  faSun,
} from '@fortawesome/free-solid-svg-icons'
import type { MouseEvent } from 'react'
import { useOsSettings } from '../../../os/OsSettingsContext'
import type { SettingsSectionId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import UiIcon from '../icons/UiIcon'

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
      onClick: (event: MouseEvent<HTMLButtonElement>) =>
        setThemePreference(themeTarget, event),
    },
    {
      id: 'wallpaper',
      label: 'Wallpaper',
      ariaLabel: 'Open wallpaper settings',
      active: false,
      icon: faImage,
      onClick: (_event: MouseEvent<HTMLButtonElement>) =>
        openSettings('wallpaper'),
    },
    {
      id: 'desktop',
      label: 'Desktop',
      ariaLabel: 'Open desktop settings',
      active: false,
      icon: faDesktop,
      onClick: (_event: MouseEvent<HTMLButtonElement>) =>
        openSettings('desktop'),
    },
    {
      id: 'settings',
      label: 'Settings',
      ariaLabel: 'Open system settings',
      active: false,
      icon: faGear,
      onClick: (_event: MouseEvent<HTMLButtonElement>) =>
        openSettings('appearance'),
    },
  ] as const

  return (
    <div className="glass-widget rounded-[var(--radius-lg)] p-3.5">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={(event) => action.onClick(event)}
            aria-label={action.ariaLabel}
            aria-pressed={action.id === 'dark' ? action.active : undefined}
            className={`flex flex-col items-start gap-2 rounded-2xl border px-2.5 py-2.5 text-left transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              action.active
                ? 'border-[color-mix(in_srgb,var(--accent-primary)_35%,var(--border))] bg-[var(--accent-muted)] text-text-primary'
                : 'border-[var(--border)] bg-[var(--surface-secondary)] text-text-secondary hover:text-text-primary'
            }`}
          >
            <UiIcon icon={action.icon} size="md" />
            <span className="type-badge font-semibold">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
