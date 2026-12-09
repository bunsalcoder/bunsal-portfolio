import {
  faBatteryEmpty,
  faBatteryFull,
  faBatteryHalf,
  faBatteryQuarter,
  faBatteryThreeQuarters,
  faBell,
  faBolt,
  faDesktop,
  faEye,
  faEyeSlash,
  faGear,
  faGlobe,
  faMoon,
  faPlugCircleXmark,
  faSun,
  faTableCells,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useEffect, useRef, useState } from 'react'
import {
  useBrowserStatus,
  type BatteryReading,
} from '../../../hooks/useBrowserStatus'
import { useNotifications } from '../../../os/NotificationContext'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  formatDownlink,
  formatEffectiveType,
  formatOnline,
  type NetworkReading,
} from '../../../os/systemMonitor'
import { BRIGHTNESS, OS_VERSION, type ThemePreference } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'

type ControlCenterProps = {
  id: string
  labelledBy: string
  onClose: () => void
  onOpenWidgets: () => void
  onOpenNotifications: () => void
}

const THEMES: { id: ThemePreference; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'auto', label: 'System' },
]

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function networkDetail(network: NetworkReading): string {
  if (!network.online) return 'No network'
  if (!network.connectionSupported) return 'Link details unavailable'
  const parts: string[] = []
  if (network.effectiveType) {
    parts.push(formatEffectiveType(network.effectiveType))
  }
  if (network.downlinkMbps !== null) {
    parts.push(formatDownlink(network.downlinkMbps))
  }
  return parts.length > 0 ? parts.join(' · ') : 'Connected'
}

function batteryIcon(battery: Extract<BatteryReading, { status: 'supported' }>) {
  if (battery.charging) return faBolt
  const pct = battery.level * 100
  if (pct >= 87.5) return faBatteryFull
  if (pct >= 62.5) return faBatteryThreeQuarters
  if (pct >= 37.5) return faBatteryHalf
  if (pct >= 12.5) return faBatteryQuarter
  return faBatteryEmpty
}

function batteryLabel(battery: Extract<BatteryReading, { status: 'supported' }>) {
  const pct = Math.round(battery.level * 100)
  return battery.charging ? `${pct}% · Charging` : `${pct}%`
}

export default function ControlCenter({
  id,
  labelledBy,
  onClose,
  onOpenWidgets,
  onOpenNotifications,
}: ControlCenterProps) {
  const {
    themePreference,
    setThemePreference,
    resolvedTheme,
    controls,
    setControl,
    desktop,
    setDesktop,
    setSettingsSection,
  } = useOsSettings()
  const { openApp } = useWindowManager()
  const { unreadCount } = useNotifications()
  const { network, battery } = useBrowserStatus()
  const [now, setNow] = useState(() => new Date())
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    panelRef.current?.focus()
  }, [])

  const openSettings = () => {
    setSettingsSection('appearance')
    openApp('appearance')
    onClose()
  }

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-labelledby={labelledBy}
      data-os-overlay="true"
      tabIndex={-1}
      className="control-center absolute top-[calc(100%+0.4rem)] right-0 z-[300] max-h-[calc(100dvh-5rem)] w-[min(20rem,calc(100vw-1.25rem))] overflow-y-auto rounded-2xl outline-none"
    >
      <header className="control-center-header">
        <div className="min-w-0">
          <p className="type-label font-semibold tracking-[0.04em] text-[var(--cc-text-secondary)] uppercase">
            Control Center
          </p>
          <p className="type-nav mt-1 font-semibold tabular-nums text-[var(--cc-text)]">
            {formatTime(now)}
            <span className="type-description ml-2 font-normal text-[var(--cc-text-secondary)]">
              {formatDate(now)}
            </span>
          </p>
        </div>
        <button
          type="button"
          className="control-center-icon-btn"
          aria-label="Close Control Center"
          onClick={onClose}
        >
          <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
        </button>
      </header>

      <section className="control-center-section" aria-label="Connectivity">
        <p className="control-center-heading">Status</p>
        <div className="control-center-status-grid">
          <StatusTile
            icon={network.online ? faGlobe : faPlugCircleXmark}
            label="Network"
            value={formatOnline(network.online)}
            detail={networkDetail(network)}
            active={network.online}
          />
          <BatteryStatusTile battery={battery} />
        </div>
      </section>

      <section className="control-center-section" aria-label="Display">
        <p className="control-center-heading">Display</p>
        <label className="control-center-slider">
          <span className="control-center-slider-label">
            <FontAwesomeIcon
              icon={resolvedTheme === 'dark' ? faMoon : faSun}
              className="text-[10px]"
              aria-hidden
            />
            Brightness
            <span className="tabular-nums text-[var(--cc-text-secondary)]">
              {controls.brightness}%
            </span>
          </span>
          <input
            type="range"
            min={BRIGHTNESS.min}
            max={BRIGHTNESS.max}
            value={controls.brightness}
            onChange={(e) => setControl('brightness', Number(e.target.value))}
            className="control-center-range"
            aria-label="Wallpaper brightness"
          />
        </label>
      </section>

      <section className="control-center-section" aria-label="Appearance">
        <p className="control-center-heading">Appearance</p>
        <div className="control-center-theme-grid" role="group" aria-label="Theme">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={themePreference === theme.id}
              onClick={() => setThemePreference(theme.id)}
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
        <p className="type-badge mt-2 text-[var(--cc-text-secondary)]">
          Active: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
          {themePreference === 'auto' ? ' (System)' : ''}
        </p>
      </section>

      <section className="control-center-section" aria-label="Quick access">
        <p className="control-center-heading">Quick Access</p>
        <div className="control-center-quick-grid">
          <QuickAction
            icon={faTableCells}
            label="Widgets"
            onClick={onOpenWidgets}
          />
          <QuickAction
            icon={faBell}
            label="Alerts"
            badge={unreadCount > 0 ? (unreadCount > 9 ? '9+' : String(unreadCount)) : undefined}
            onClick={onOpenNotifications}
          />
          <QuickAction
            icon={faGear}
            label="Settings"
            onClick={openSettings}
          />
          <QuickAction
            icon={faDesktop}
            label="Desktop"
            onClick={() => {
              setSettingsSection('desktop')
              openApp('appearance')
              onClose()
            }}
          />
        </div>
      </section>

      <section className="control-center-section" aria-label="Desktop visibility">
        <p className="control-center-heading">Desktop</p>
        <div className="control-center-toggle-stack">
          <ToggleRow
            label="Widgets & profile"
            pressed={desktop.showWidgets}
            onClick={() => setDesktop('showWidgets', !desktop.showWidgets)}
          />
          <ToggleRow
            label="Dock"
            pressed={desktop.dockVisible}
            onClick={() => setDesktop('dockVisible', !desktop.dockVisible)}
          />
          <ToggleRow
            label="Desktop icons"
            pressed={desktop.showDesktopShortcuts}
            onClick={() =>
              setDesktop('showDesktopShortcuts', !desktop.showDesktopShortcuts)
            }
            icon={desktop.showDesktopShortcuts ? faEye : faEyeSlash}
          />
        </div>
      </section>

      <footer className="control-center-footer">
        <p className="type-badge font-mono text-[var(--cc-text-secondary)]">
          BUNSAL OS {OS_VERSION}
        </p>
      </footer>
    </div>
  )
}

function BatteryStatusTile({ battery }: { battery: BatteryReading }) {
  switch (battery.status) {
    case 'supported':
      return (
        <StatusTile
          icon={batteryIcon(battery)}
          label="Battery"
          value={batteryLabel(battery)}
          detail={battery.charging ? 'Power connected' : 'On battery'}
          active={battery.charging || battery.level > 0.2}
        />
      )
    case 'unsupported':
      return (
        <StatusTile
          icon={faBatteryEmpty}
          label="Battery"
          value="Unavailable"
          detail="Not exposed by this browser"
          active={false}
          muted
        />
      )
    case 'pending':
      return (
        <StatusTile
          icon={faBatteryEmpty}
          label="Battery"
          value="Checking…"
          detail="Reading browser power status"
          active={false}
          muted
        />
      )
    default: {
      const _exhaustive: never = battery
      return _exhaustive
    }
  }
}

function StatusTile({
  icon,
  label,
  value,
  detail,
  active,
  muted = false,
}: {
  icon: IconDefinition
  label: string
  value: string
  detail: string
  active: boolean
  muted?: boolean
}) {
  return (
    <div
      className={`control-center-status-tile ${
        active ? 'control-center-status-tile--active' : ''
      } ${muted ? 'control-center-status-tile--muted' : ''}`}
      title={detail}
    >
      <FontAwesomeIcon
        icon={icon}
        className="control-center-status-icon"
        aria-hidden
      />
      <div className="min-w-0">
        <p className="type-badge text-[var(--cc-text-secondary)]">{label}</p>
        <p className="type-label truncate font-semibold text-[var(--cc-text)]">
          {value}
        </p>
        <p className="type-badge truncate text-[var(--cc-text-secondary)]">
          {detail}
        </p>
      </div>
    </div>
  )
}

function QuickAction({
  icon,
  label,
  badge,
  onClick,
}: {
  icon: IconDefinition
  label: string
  badge?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="control-center-quick-btn"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} unread` : label}
    >
      <span className="control-center-quick-icon" aria-hidden>
        <FontAwesomeIcon icon={icon} className="text-[12px]" />
        {badge ? <span className="control-center-quick-badge">{badge}</span> : null}
      </span>
      <span className="type-badge font-semibold">{label}</span>
    </button>
  )
}

function ToggleRow({
  label,
  pressed,
  onClick,
  icon,
}: {
  label: string
  pressed: boolean
  onClick: () => void
  icon?: IconDefinition
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`control-center-toggle ${
        pressed ? 'control-center-toggle--on' : ''
      }`}
    >
      <span className="type-label inline-flex items-center gap-2">
        {icon ? <FontAwesomeIcon icon={icon} className="text-[11px]" /> : null}
        {label}
      </span>
      <span className="control-center-toggle-pill" aria-hidden>
        {pressed ? 'On' : 'Off'}
      </span>
    </button>
  )
}
