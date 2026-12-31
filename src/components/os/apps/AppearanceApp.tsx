import {
  faChevronDown,
  faChevronUp,
  faCircleInfo,
  faDesktop,
  faImage,
  faKeyboard,
  faPalette,
  faTableCells,
  faTableColumns,
  faWindowMaximize,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import profileDark from '../../../assets/profile.jpg'
import profileLight from '../../../assets/profile-light.jpg'
import { site } from '../../../data/site'
import { ACCENTS } from '../../../os/accents'
import { OS_SHORTCUTS, type ShortcutDef } from '../../../os/keyboard'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  DOCK_ICON_SIZE,
  OS_VERSION,
  type AccentId,
  type DesktopIconSize,
  type SettingsSectionId,
  type ThemePreference,
} from '../../../os/types'
import {
  moveWidgetCenterOrder,
  sanitizeWidgetCenterOrder,
  WIDGET_CENTER_META,
  type WidgetCenterId,
} from '../../../os/widgets/center'
import {
  consumeSettingsDetailRequest,
  SETTINGS_DETAIL_EVENT,
} from '../../../os/mobileApps'
import {
  LIVE_WALLPAPER_PAIRS,
  WALLPAPER_BY_ID,
  getLiveWallpaperPair,
  getWallpaperMeta,
  type WallpaperMeta,
} from '../../../os/wallpapers'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileSettings from '../mobile/MobileSettings'
import { useMobileShellOptional } from '../mobile/MobileShellContext'
import Window from '../shell/Window'

const NAV: {
  id: SettingsSectionId
  label: string
  icon: typeof faPalette
  color: string
}[] = [
  { id: 'appearance', label: 'Appearance', icon: faPalette, color: '#3B82F6' },
  { id: 'wallpaper', label: 'Wallpaper', icon: faImage, color: '#06B6D4' },
  { id: 'desktop', label: 'Desktop', icon: faDesktop, color: '#6366F1' },
  { id: 'dock', label: 'Dock', icon: faTableColumns, color: '#10B981' },
  { id: 'windows', label: 'Windows', icon: faWindowMaximize, color: '#8B5CF6' },
  { id: 'widgets', label: 'Widgets', icon: faTableCells, color: '#F59E0B' },
  { id: 'keyboard', label: 'Keyboard', icon: faKeyboard, color: '#64748B' },
  { id: 'about', label: 'About', icon: faCircleInfo, color: '#EC4899' },
]

const THEMES: { id: ThemePreference; label: string; hint: string }[] = [
  { id: 'light', label: 'Light', hint: 'Cool white surfaces' },
  { id: 'dark', label: 'Dark', hint: 'Midnight navy desktop' },
  { id: 'auto', label: 'System', hint: 'Follows OS preference' },
]

const ICON_SIZES: { id: DesktopIconSize; label: string }[] = [
  { id: 'sm', label: 'Small' },
  { id: 'md', label: 'Medium' },
  { id: 'lg', label: 'Large' },
]

const ACCENT_ORDER = Object.keys(ACCENTS) as AccentId[]

function SectionFrame({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="settings-section">
      <header className="settings-section-header">
        <h3 className="settings-section-title">{title}</h3>
        <p className="settings-section-desc">{description}</p>
      </header>
      <div className="settings-section-body">{children}</div>
    </div>
  )
}

function PrefCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="settings-pref-card">
      <div className="settings-pref-card-copy">
        <p className="settings-pref-label">{title}</p>
        {description ? (
          <p className="settings-pref-hint">{description}</p>
        ) : null}
      </div>
      <div className="settings-pref-card-control">{children}</div>
    </div>
  )
}

function Toggle({
  pressed,
  onChange,
  label,
}: {
  pressed: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      onClick={() => onChange(!pressed)}
      className={`settings-toggle ${pressed ? 'settings-toggle--on' : ''}`}
    >
      <span className="settings-toggle-thumb" />
    </button>
  )
}

function WallpaperThumb({
  paper,
  selected,
  onSelect,
}: {
  paper: WallpaperMeta
  selected: boolean
  onSelect: () => void
}) {
  const previewSrc =
    paper.thumbSrc ?? paper.posterSrc ?? paper.src
  const showImagePreview =
    (paper.kind === 'photo' || paper.kind === 'live') && Boolean(previewSrc)

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Use ${paper.label} wallpaper`}
      onClick={onSelect}
      className={`settings-wallpaper-thumb ${
        selected ? 'settings-wallpaper-thumb--active' : ''
      }`}
    >
      <span
        className="settings-wallpaper-preview"
        data-wallpaper={paper.id}
        data-wallpaper-kind={paper.kind}
        aria-hidden
      >
        {showImagePreview && previewSrc ? (
          <span
            className={
              paper.kind === 'live'
                ? 'os-wallpaper-live-thumb absolute inset-0'
                : 'os-wallpaper-photo-thumb absolute inset-0'
            }
            style={{ backgroundImage: `url(${previewSrc})` }}
          />
        ) : (
          <span className="os-wallpaper-premium absolute inset-0" />
        )}
      </span>
      <span className="settings-wallpaper-label">{paper.label}</span>
    </button>
  )
}

function ShortcutChordLabel({ label }: { label: string }) {
  const chords = label.split(' / ').map((part) => part.trim()).filter(Boolean)
  return (
    <div className="settings-shortcut-chords">
      {chords.map((chord) => (
        <kbd key={chord} className="settings-shortcut-kbd">
          {chord}
        </kbd>
      ))}
    </div>
  )
}

function ShortcutRow({ shortcut }: { shortcut: ShortcutDef }) {
  const hasConflictNote = Boolean(shortcut.note)

  return (
    <article
      className={`settings-shortcut ${
        hasConflictNote ? 'settings-shortcut--conflict' : ''
      } ${shortcut.enabled ? '' : 'settings-shortcut--inactive'}`}
    >
      <div className="settings-shortcut-top">
        <ShortcutChordLabel label={shortcut.label} />
        <div className="settings-shortcut-badges">
          {shortcut.enabled ? (
            <span className="settings-shortcut-badge">Registered</span>
          ) : (
            <span className="settings-shortcut-badge settings-shortcut-badge--inactive">
              Inactive
            </span>
          )}
          {hasConflictNote ? (
            <span className="settings-shortcut-badge settings-shortcut-badge--host">
              Browser / OS note
            </span>
          ) : null}
        </div>
      </div>
      <p className="settings-shortcut-action">{shortcut.action}</p>
      <p className="settings-shortcut-context">
        <span className="settings-shortcut-meta-label">When</span>
        {shortcut.context}
      </p>
      {shortcut.note ? (
        <p className="settings-shortcut-note">
          <span className="settings-shortcut-meta-label">Note</span>
          {shortcut.note}
        </p>
      ) : null}
    </article>
  )
}

export default function AppearanceApp() {
  const {
    themePreference,
    setThemePreference,
    accent,
    setAccent,
    desktop,
    setDesktop,
    setWallpaper,
    settingsSection,
    setSettingsSection,
    resolvedTheme,
  } = useOsSettings()
  const { mode: presentation } = useOsPresentation()
  const mobileShell = useMobileShellOptional()
  const { windows, isActive } = useWindowManager()
  const [query, setQuery] = useState('')
  const appearanceWin = windows.appearance
  const mobileShown =
    appearanceWin.open && !appearanceWin.minimized && isActive('appearance')
  const [settingsStartInDetail, setSettingsStartInDetail] = useState(false)

  useEffect(() => {
    const openDetail = () => setSettingsStartInDetail(true)
    window.addEventListener(SETTINGS_DETAIL_EVENT, openDetail)
    return () => window.removeEventListener(SETTINGS_DETAIL_EVENT, openDetail)
  }, [])

  // Consume deep-link when Settings becomes open (LazyAppHost may keep this
  // module mounted after close, so mount-only effects are not enough).
  useEffect(() => {
    if (!appearanceWin.open) return
    if (consumeSettingsDetailRequest()) {
      setSettingsStartInDetail(true)
    }
  }, [appearanceWin.open])

  const clearSettingsDetailIntent = useCallback(() => {
    setSettingsStartInDetail(false)
  }, [])

  // Touch-first mobile Settings: hide keyboard shortcut docs/config from nav
  // and search. Desktop keeps the full Keyboard section unchanged.
  const settingsNav = useMemo(
    () =>
      presentation === 'mobile'
        ? NAV.filter((item) => item.id !== 'keyboard')
        : NAV,
    [presentation],
  )

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return settingsNav
    return settingsNav.filter((item) => {
      if (
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      ) {
        return true
      }
      if (item.id === 'keyboard') {
        return (
          q.includes('shortcut') ||
          q.includes('hotkey') ||
          q.includes('keybind') ||
          'app switcher'.includes(q)
        )
      }
      return false
    })
  }, [query, settingsNav])

  // Keyboard content is desktop-only; keep mobile on a touch-relevant section.
  const activeSection: SettingsSectionId =
    presentation === 'mobile' && settingsSection === 'keyboard'
      ? 'appearance'
      : settingsSection

  const sidebar = (
    <div className="settings-sidebar">
      <label className="settings-search">
        <span className="sr-only">Search settings</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search settings"
          className="settings-search-input"
        />
      </label>

      <div className="settings-sidebar-profile">
        <div className="settings-sidebar-avatar">
          <img
            src={profileDark}
            alt=""
            aria-hidden
            className="profile-photo about-avatar-img about-avatar-img--dark"
          />
          <img
            src={profileLight}
            alt=""
            aria-hidden
            className="profile-photo about-avatar-img about-avatar-img--light"
          />
        </div>
        <div className="min-w-0">
          <p className="type-nav truncate font-semibold text-text">
            {site.name}
          </p>
          <p className="type-badge truncate text-text-soft">BUNSAL OS</p>
        </div>
      </div>

      <nav className="settings-nav" aria-label="Settings categories">
        {filteredNav.map((item) => {
          const active = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setSettingsSection(item.id)}
              className={`settings-nav-item ${
                active ? 'settings-nav-item--active' : ''
              }`}
            >
              <span
                className="settings-nav-icon settings-nav-icon--colored"
                style={{ background: item.color }}
                aria-hidden
              >
                <FontAwesomeIcon icon={item.icon} />
              </span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )

  let content: ReactNode
  switch (activeSection) {
    case 'appearance':
      content = (
        <SectionFrame
          title="Appearance"
          description="Theme and accent color for the entire desktop environment."
        >
          <div>
            <p className="settings-group-label">Theme</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={themePreference === theme.id}
                  onClick={(event) => setThemePreference(theme.id, event)}
                  className={`settings-theme-card ${
                    themePreference === theme.id
                      ? 'settings-theme-card--active'
                      : ''
                  }`}
                >
                  <span
                    aria-hidden
                    className={`settings-theme-swatch settings-theme-swatch--${theme.id}`}
                  />
                  <span className="settings-pref-label">{theme.label}</span>
                  <span className="settings-pref-hint">{theme.hint}</span>
                </button>
              ))}
            </div>
            <p className="type-description mt-2 text-text-soft">
              Currently showing{' '}
              <span className="text-text-muted">
                {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
              </span>
              {themePreference === 'auto' ? ' from system preference' : ''}.
            </p>
          </div>

          <div>
            <p className="settings-group-label">Accent color</p>
            <div className="flex flex-wrap gap-2">
              {ACCENT_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  title={ACCENTS[id].label}
                  aria-label={ACCENTS[id].label}
                  aria-pressed={accent === id}
                  onClick={() => setAccent(id)}
                  className={`h-8 w-8 rounded-full transition-transform duration-[var(--duration-fast)] ${
                    accent === id
                      ? 'scale-110 ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--surface-primary)]'
                      : 'hover:scale-105'
                  }`}
                  style={{ background: ACCENTS[id].hex }}
                />
              ))}
            </div>
          </div>
        </SectionFrame>
      )
      break
    case 'wallpaper': {
      const activePaper = getWallpaperMeta(desktop.wallpaperId)
      let kindHint: string
      switch (activePaper.kind) {
        case 'photo':
          kindHint =
            'Photo wallpapers keep a subtle contrast veil so desktop chrome stays readable.'
          break
        case 'live': {
          const activePair = getLiveWallpaperPair(activePaper.id)
          const pairHint = activePair
            ? `dark ↔ ${WALLPAPER_BY_ID[activePair.dark].label}, light ↔ ${WALLPAPER_BY_ID[activePair.light].label}`
            : 'dark ↔ light couple'
          kindHint = `Live wallpapers stay in their couple (${pairHint}) when the theme changes, and loop muted video; reduce-motion uses a still poster.`
          break
        }
        default: {
          const _exhaustive: never = activePaper.kind
          kindHint = _exhaustive
          break
        }
      }
      const activePreviewSrc =
        activePaper.src ?? activePaper.posterSrc ?? activePaper.thumbSrc
      content = (
        <SectionFrame
          title="Wallpaper"
          description="Choose a wallpaper couple. Each has a matching light and dark scene."
        >
          <div className="settings-active-wallpaper-card">
            <div
              className="settings-active-wallpaper-screen"
              style={
                activePreviewSrc
                  ? { backgroundImage: `url(${activePreviewSrc})` }
                  : undefined
              }
              aria-hidden
            >
              <span className="settings-active-wallpaper-dock" />
            </div>
            <div className="settings-active-wallpaper-meta">
              <p className="settings-active-wallpaper-eyebrow">Active Scene</p>
              <h4 className="settings-active-wallpaper-title">
                {activePaper.label}
              </h4>
              <p className="settings-active-wallpaper-desc">
                {activePaper.description}
              </p>
            </div>
          </div>

          <div>
            <p className="settings-group-label">Wallpapers</p>
            <div className="flex flex-col gap-3">
              {LIVE_WALLPAPER_PAIRS.map((pair) => {
                const darkPaper = WALLPAPER_BY_ID[pair.dark]
                const lightPaper = WALLPAPER_BY_ID[pair.light]
                return (
                  <div key={pair.id} className="settings-live-pair">
                    <div className="settings-live-pair-header">
                      <p className="settings-live-pair-label">{pair.label}</p>
                      <p className="settings-live-pair-hint">
                        Dark · {darkPaper.label} ↔ Light · {lightPaper.label}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <WallpaperThumb
                        paper={darkPaper}
                        selected={desktop.wallpaperId === darkPaper.id}
                        onSelect={() => setWallpaper(darkPaper.id)}
                      />
                      <WallpaperThumb
                        paper={lightPaper}
                        selected={desktop.wallpaperId === lightPaper.id}
                        onSelect={() => setWallpaper(lightPaper.id)}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <p className="type-description text-text-muted">
            {activePaper.description} {kindHint}
          </p>
        </SectionFrame>
      )
      break
    }
    case 'desktop':
      content = (
        <SectionFrame
          title="Desktop"
          description="Control shortcuts, greeting, and desktop density."
        >
          <PrefCard
            title="Desktop shortcuts"
            description="Show portfolio app icons on the left of the desktop."
          >
            <Toggle
              label="Desktop shortcuts"
              pressed={desktop.showDesktopShortcuts}
              onChange={(next) => setDesktop('showDesktopShortcuts', next)}
            />
          </PrefCard>
          <PrefCard
            title="Desktop greeting"
            description="Show greeting message on large screens."
          >
            <Toggle
              label="Desktop greeting"
              pressed={desktop.showGreeting}
              onChange={(next) => setDesktop('showGreeting', next)}
            />
          </PrefCard>
          <PrefCard
            title="Shortcut size"
            description="Desktop icon size for labeled shortcuts."
          >
            <div className="flex gap-1.5">
              {ICON_SIZES.map((size) => (
                <button
                  key={size.id}
                  type="button"
                  aria-pressed={desktop.desktopIconSize === size.id}
                  onClick={() => setDesktop('desktopIconSize', size.id)}
                  className={`type-label rounded-lg px-2.5 py-1.5 transition-colors duration-[var(--duration-fast)] ${
                    desktop.desktopIconSize === size.id
                      ? 'bg-[var(--accent-muted)] text-text'
                      : 'bg-[var(--surface-secondary)] text-text-muted hover:text-text'
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </PrefCard>
        </SectionFrame>
      )
      break
    case 'dock':
      content = (
        <SectionFrame
          title="Dock"
          description="Visibility, icon size, and hover magnification for the bottom dock."
        >
          <PrefCard
            title="Show dock"
            description="Hide the dock when you want a cleaner desktop."
          >
            <Toggle
              label="Show dock"
              pressed={desktop.dockVisible}
              onChange={(next) => setDesktop('dockVisible', next)}
            />
          </PrefCard>
          <PrefCard
            title="Position"
            description="Only the bottom dock is implemented."
          >
            <span className="type-label rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1.5 text-text-muted">
              Bottom
            </span>
          </PrefCard>
          <PrefCard
            title="Icon size"
            description={`${DOCK_ICON_SIZE.min}–${DOCK_ICON_SIZE.max}px. Default ${DOCK_ICON_SIZE.default}px.`}
          >
            <div className="flex min-w-[10rem] flex-col gap-1">
              <input
                type="range"
                min={DOCK_ICON_SIZE.min}
                max={DOCK_ICON_SIZE.max}
                value={desktop.dockIconSize}
                onChange={(e) =>
                  setDesktop('dockIconSize', Number(e.target.value))
                }
                className="w-full accent-[var(--accent-primary)]"
                aria-label="Dock icon size"
              />
              <span className="type-badge font-mono text-text-soft">
                {desktop.dockIconSize}px
              </span>
            </div>
          </PrefCard>
          <PrefCard
            title="Magnification"
            description="Restrained hover scaling along the dock."
          >
            <Toggle
              label="Dock magnification"
              pressed={desktop.dockMagnification}
              onChange={(next) => setDesktop('dockMagnification', next)}
            />
          </PrefCard>
        </SectionFrame>
      )
      break
    case 'windows':
      content = (
        <SectionFrame
          title="Windows"
          description="Motion preferences for the shared window manager. Geometry rules stay enforced."
        >
          <PrefCard
            title="Window animations"
            description="Subtle open and close motion for application windows."
          >
            <Toggle
              label="Window animations"
              pressed={desktop.windowAnimations}
              onChange={(next) => setDesktop('windowAnimations', next)}
            />
          </PrefCard>
          <PrefCard
            title="Reduce motion"
            description="Prefer quieter transitions across BUNSAL OS chrome."
          >
            <Toggle
              label="Reduce motion"
              pressed={desktop.reduceMotion}
              onChange={(next) => setDesktop('reduceMotion', next)}
            />
          </PrefCard>
          <div className="settings-note">
            Window sizing, viewport clamping, and accessible title-bar controls
            are managed by the shared window manager and are not overridden
            here. Positions, sizes, open windows, minimize/maximize state, and
            stacking order stay in the current browser session only — a reload
            or new visit returns to a clean desktop. Theme, wallpaper, dock,
            and related preferences still persist separately.
          </div>
        </SectionFrame>
      )
      break
    case 'widgets': {
      const widgetOrder = sanitizeWidgetCenterOrder(desktop.widgetOrder)
      const moveWidget = (id: WidgetCenterId, direction: 'up' | 'down') => {
        setDesktop(
          'widgetOrder',
          moveWidgetCenterOrder(widgetOrder, id, direction),
        )
      }
      content = (
        <SectionFrame
          title="Widgets"
          description="Profile stays on the desktop. Weather, World Clock, Calendar, System Monitor, and Focus Timer open from Widget Center in the menu bar."
        >
          <PrefCard
            title="Show widgets"
            description="Master visibility for the desktop profile card and Widget Center contents."
          >
            <Toggle
              label="Show widgets"
              pressed={desktop.showWidgets}
              onChange={(next) => setDesktop('showWidgets', next)}
            />
          </PrefCard>
          <PrefCard
            title="Profile widget"
            description="Compact portrait card with verified social links on the desktop."
          >
            <Toggle
              label="Profile widget"
              pressed={desktop.showProfileWidget}
              onChange={(next) => setDesktop('showProfileWidget', next)}
            />
          </PrefCard>
          <PrefCard
            title="Weather widget"
            description={WIDGET_CENTER_META.weather.description}
          >
            <Toggle
              label="Weather widget"
              pressed={desktop.showWeatherWidget}
              onChange={(next) => setDesktop('showWeatherWidget', next)}
            />
          </PrefCard>
          <PrefCard
            title="World Clock widget"
            description={WIDGET_CENTER_META.worldClock.description}
          >
            <Toggle
              label="World Clock widget"
              pressed={desktop.showWorldClockWidget}
              onChange={(next) => setDesktop('showWorldClockWidget', next)}
            />
          </PrefCard>
          <PrefCard
            title="Calendar widget"
            description={WIDGET_CENTER_META.calendar.description}
          >
            <Toggle
              label="Calendar widget"
              pressed={desktop.showCalendarWidget}
              onChange={(next) => setDesktop('showCalendarWidget', next)}
            />
          </PrefCard>
          <PrefCard
            title="System Monitor widget"
            description={WIDGET_CENTER_META.systemMonitor.description}
          >
            <Toggle
              label="System Monitor widget"
              pressed={desktop.showSystemMonitorWidget}
              onChange={(next) => setDesktop('showSystemMonitorWidget', next)}
            />
          </PrefCard>
          <PrefCard
            title="Focus Timer widget"
            description={WIDGET_CENTER_META.focusTimer.description}
          >
            <Toggle
              label="Focus Timer widget"
              pressed={desktop.showFocusTimerWidget}
              onChange={(next) => setDesktop('showFocusTimerWidget', next)}
            />
          </PrefCard>
          <div className="settings-widget-order-card">
            <div className="settings-pref-card-copy">
              <p className="settings-pref-label">Widget Center order</p>
              <p className="settings-pref-hint">
                Reorder widgets in the Widget Center grid. Selections persist
                with your other desktop preferences.
              </p>
            </div>
            <ul className="settings-widget-order">
              {widgetOrder.map((id, index) => {
                const meta = WIDGET_CENTER_META[id]
                const enabled = desktop[meta.visibilityKey]
                return (
                  <li key={id} className="settings-widget-order-row">
                    <div className="min-w-0">
                      <p className="type-label font-medium text-text">
                        {meta.label}
                      </p>
                      <p className="type-badge text-text-soft">
                        {enabled ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} up`}
                        disabled={index === 0}
                        onClick={() => moveWidget(id, 'up')}
                        className="settings-widget-order-btn"
                      >
                        <FontAwesomeIcon
                          icon={faChevronUp}
                          className="text-[11px]"
                        />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} down`}
                        disabled={index === widgetOrder.length - 1}
                        onClick={() => moveWidget(id, 'down')}
                        className="settings-widget-order-btn"
                      >
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className="text-[11px]"
                        />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <PrefCard
            title="Temperature unit"
            description="Applies to the Widget Center weather card. Wind stays in km/h."
          >
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'celsius', label: '°C' },
                  { id: 'fahrenheit', label: '°F' },
                ] as const
              ).map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  aria-pressed={desktop.weatherTemperatureUnit === unit.id}
                  onClick={() =>
                    setDesktop('weatherTemperatureUnit', unit.id)
                  }
                  className={`type-label rounded-lg px-2.5 py-1.5 transition-colors duration-[var(--duration-fast)] ${
                    desktop.weatherTemperatureUnit === unit.id
                      ? 'bg-[var(--accent-muted)] text-text'
                      : 'bg-[var(--surface-secondary)] text-text-muted hover:text-text'
                  }`}
                >
                  {unit.label}
                </button>
              ))}
            </div>
          </PrefCard>
        </SectionFrame>
      )
      break
    }
    case 'keyboard':
      content = (
        <SectionFrame
          title="Keyboard"
          description="Desktop shortcuts from the shared OS_SHORTCUTS registry. Window-management chords apply on viewports ≥1024px; Spotlight (Ctrl+K) works on all viewports. Native OS or browser shortcuts may intercept combinations before the page receives them."
        >
          <div className="settings-note">
            App Switcher: prefer{' '}
            <kbd className="settings-shortcut-kbd settings-shortcut-kbd--inline">
              Alt + Tab
            </kbd>{' '}
            when the page receives keys; use{' '}
            <kbd className="settings-shortcut-kbd settings-shortcut-kbd--inline">
              Ctrl + Alt + Tab
            </kbd>{' '}
            as the in-app fallback if the host steals Alt+Tab. Dock, side-nav,
            and window titlebars remain reliable UI alternatives.
          </div>
          <div className="settings-shortcut-list" role="list">
            {OS_SHORTCUTS.map((shortcut) => (
              <div key={shortcut.id} role="listitem">
                <ShortcutRow shortcut={shortcut} />
              </div>
            ))}
          </div>
        </SectionFrame>
      )
      break
    case 'about':
      content = (
        <SectionFrame
          title="About BUNSAL OS"
          description="Portfolio desktop environment built as an interactive operating system shell."
        >
          <div className="settings-about-card">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-2)] text-lg font-bold text-[var(--accent-fg)]"
              >
                B
              </span>
              <div>
                <p className="type-section text-text">BUNSAL OS</p>
                <p className="type-description text-text-muted">
                  Version {OS_VERSION}
                </p>
              </div>
            </div>
            <dl className="settings-about-meta">
              <div>
                <dt>Environment</dt>
                <dd>React · TypeScript · Vite</dd>
              </div>
              <div>
                <dt>Theme engine</dt>
                <dd>Light · Dark · System</dd>
              </div>
              <div>
                <dt>Wallpaper</dt>
                <dd>Live · CSS atmospheres · photographic mode</dd>
              </div>
            </dl>
          </div>
        </SectionFrame>
      )
      break
    default: {
      const _exhaustive: never = activeSection
      content = _exhaustive
      break
    }
  }

  if (presentation === 'mobile') {
    if (!appearanceWin.open) return null
    return (
      <section
        className={`os-mobile-window os-mobile-window--settings${
          mobileShown ? ' os-mobile-window--active' : ' os-mobile-window--idle'
        }`}
        data-os-mobile-app="appearance"
        data-active={mobileShown ? 'true' : 'false'}
        data-minimized={appearanceWin.minimized ? 'true' : 'false'}
        aria-label="Settings"
        aria-hidden={mobileShown ? undefined : true}
        style={{ pointerEvents: mobileShown ? 'auto' : 'none' }}
      >
        <MobileSettings
          nav={filteredNav}
          query={query}
          onQueryChange={setQuery}
          section={activeSection}
          onSelectSection={setSettingsSection}
          content={content}
          onHome={() => mobileShell?.goHome()}
          onOpenSwitcher={() => mobileShell?.openSwitcher()}
          startInDetail={settingsStartInDetail}
          onDetailHandled={clearSettingsDetailIntent}
        />
      </section>
    )
  }

  return (
    <Window
      id="appearance"
      sidebar={sidebar}
      sidebarClassName="settings-app-sidebar"
      bodyClassName="os-app-content--flush"
    >
      <div className="settings-content scrollbar-thin">{content}</div>
    </Window>
  )
}
