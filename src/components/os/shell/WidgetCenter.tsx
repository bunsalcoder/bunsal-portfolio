import {
  faGear,
  faTableCells,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  sanitizeWidgetCenterOrder,
  WIDGET_CENTER_META,
  type WidgetCenterId,
} from '../../../os/widgets/center'
import { useWindowManager } from '../../../os/WindowManagerContext'
import CalendarWidget from '../widgets/CalendarWidget'
import FocusTimerWidget from '../widgets/FocusTimerWidget'
import SystemMonitorWidget from '../widgets/SystemMonitorWidget'
import WeatherWidget from '../widgets/WeatherWidget'
import WorldClockWidget from '../widgets/WorldClockWidget'

type WidgetCenterProps = {
  id: string
  labelledBy: string
  onClose: () => void
}

function renderWidget(id: WidgetCenterId) {
  switch (id) {
    case 'weather':
      return <WeatherWidget />
    case 'worldClock':
      return <WorldClockWidget />
    case 'calendar':
      return <CalendarWidget />
    case 'systemMonitor':
      return <SystemMonitorWidget />
    case 'focusTimer':
      return <FocusTimerWidget />
    default: {
      const _exhaustive: never = id
      return _exhaustive
    }
  }
}

export default function WidgetCenter({
  id,
  labelledBy,
  onClose,
}: WidgetCenterProps) {
  const { desktop, setSettingsSection } = useOsSettings()
  const { openApp } = useWindowManager()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const enabledWidgets = useMemo(() => {
    const order = sanitizeWidgetCenterOrder(desktop.widgetOrder)
    return order.filter((widgetId) => {
      const meta = WIDGET_CENTER_META[widgetId]
      return desktop[meta.visibilityKey]
    })
  }, [desktop])

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  const openWidgetSettings = () => {
    setSettingsSection('widgets')
    openApp('appearance')
    onClose()
  }

  const host =
    typeof document !== 'undefined'
      ? (document.querySelector('.os-desktop') ?? document.body)
      : null

  if (!host) return null

  return createPortal(
    <>
      <button
        type="button"
        className="widget-center-backdrop"
        aria-label="Dismiss Widget Center"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="false"
        aria-labelledby={labelledBy}
        data-os-overlay="true"
        tabIndex={-1}
        className="widget-center surface-popover"
      >
        <header className="widget-center-header">
          <div className="min-w-0">
            <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
              BUNSAL OS
            </p>
            <h2 className="type-window mt-0.5 text-text-primary">
              Widget Center
            </h2>
            <p className="type-label mt-0.5 text-text-soft">
              {desktop.showWidgets
                ? 'Your desktop information widgets'
                : 'Desktop widgets are currently hidden'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              className="notification-header-btn"
              onClick={openWidgetSettings}
            >
              <FontAwesomeIcon icon={faGear} className="mr-1 text-[11px]" />
              Manage
            </button>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close Widget Center"
              className="notification-header-icon"
              onClick={onClose}
            >
              <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
            </button>
          </div>
        </header>

        <div className="widget-center-body scrollbar-thin">
          {!desktop.showWidgets ? (
            <div className="widget-center-empty">
              <span className="widget-center-empty-icon" aria-hidden>
                <FontAwesomeIcon icon={faTableCells} />
              </span>
              <p className="type-nav font-semibold text-text-primary">
                Widgets are turned off
              </p>
              <p className="type-description mt-1 text-text-muted">
                Enable desktop widgets in System Settings to show Weather,
                World Clock, Calendar, System Monitor, and Focus Timer here.
              </p>
              <button
                type="button"
                className="notification-action mt-3"
                onClick={openWidgetSettings}
              >
                Open Widget Settings
              </button>
            </div>
          ) : enabledWidgets.length === 0 ? (
            <div className="widget-center-empty">
              <span className="widget-center-empty-icon" aria-hidden>
                <FontAwesomeIcon icon={faTableCells} />
              </span>
              <p className="type-nav font-semibold text-text-primary">
                No widgets enabled
              </p>
              <p className="type-description mt-1 text-text-muted">
                Turn on Weather, World Clock, Calendar, System Monitor, or Focus
                Timer in System Settings → Widgets.
              </p>
              <button
                type="button"
                className="notification-action mt-3"
                onClick={openWidgetSettings}
              >
                Open Widget Settings
              </button>
            </div>
          ) : (
            <div className="widget-center-grid">
              {enabledWidgets.map((widgetId) => {
                const meta = WIDGET_CENTER_META[widgetId]
                return (
                  <div
                    key={widgetId}
                    className={`widget-center-card${
                      meta.fullWidth ? ' widget-center-card--full' : ''
                    }`}
                  >
                    {renderWidget(widgetId)}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>,
    document.body,
  )
}
