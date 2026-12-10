import {
  faChevronLeft,
  faGear,
  faTableCells,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { MOTION } from '../../../os/designTokens'
import { requestSettingsDetail } from '../../../os/mobileApps'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  mobileDashboardWidgetOrder,
  WIDGET_CENTER_META,
  type WidgetCenterId,
} from '../../../os/widgets/center'
import { useWindowManager } from '../../../os/WindowManagerContext'
import CalendarWidget from '../widgets/CalendarWidget'
import FocusTimerWidget from '../widgets/FocusTimerWidget'
import SystemMonitorWidget from '../widgets/SystemMonitorWidget'
import WeatherWidget from '../widgets/WeatherWidget'
import WorldClockWidget from '../widgets/WorldClockWidget'

type MobileWidgetDashboardProps = {
  open: boolean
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

export default function MobileWidgetDashboard({
  open,
  onClose,
}: MobileWidgetDashboardProps) {
  const { desktop, setSettingsSection } = useOsSettings()
  const { openApp } = useWindowManager()
  const reduced = useOsReducedMotion()
  const backRef = useRef<HTMLButtonElement>(null)

  const enabledWidgets = useMemo(() => {
    const order = mobileDashboardWidgetOrder(desktop.widgetOrder)
    return order.filter((widgetId) => {
      const meta = WIDGET_CENTER_META[widgetId]
      return desktop[meta.visibilityKey]
    })
  }, [desktop])

  useEffect(() => {
    if (!open) return
    backRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const openWidgetSettings = () => {
    setSettingsSection('widgets')
    openApp('appearance')
    requestSettingsDetail()
    onClose()
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="os-mobile-widgets-root"
          role="dialog"
          aria-modal="true"
          aria-labelledby="os-mobile-widgets-title"
          data-os-overlay="true"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            reduced ? { duration: 0 } : { duration: MOTION.fast / 1000 }
          }
        >
          <motion.div
            className="os-mobile-widgets-panel"
            initial={reduced ? false : { y: 28, opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: 18, opacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    duration: MOTION.smooth / 1000,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            <header className="os-mobile-widgets-header">
              <button
                ref={backRef}
                type="button"
                className="os-mobile-widgets-back"
                aria-label="Back to Home"
                onClick={onClose}
              >
                <FontAwesomeIcon icon={faChevronLeft} aria-hidden />
                <span>Home</span>
              </button>
              <div className="os-mobile-widgets-heading">
                <p className="os-mobile-widgets-eyebrow">BUNSAL OS</p>
                <h2 id="os-mobile-widgets-title">Widgets</h2>
              </div>
              <button
                type="button"
                className="os-mobile-widgets-manage"
                aria-label="Manage widgets"
                onClick={openWidgetSettings}
              >
                <FontAwesomeIcon icon={faGear} aria-hidden />
              </button>
            </header>

            <div className="os-mobile-widgets-scroll scrollbar-thin">
              {!desktop.showWidgets ? (
                <div className="os-mobile-widgets-empty" role="status">
                  <span className="os-mobile-widgets-empty-icon" aria-hidden>
                    <FontAwesomeIcon icon={faTableCells} />
                  </span>
                  <p className="os-mobile-widgets-empty-title">
                    Widgets are turned off
                  </p>
                  <p className="os-mobile-widgets-empty-copy">
                    Enable widgets in Settings to show Weather, World Clock,
                    Calendar, Focus Timer, and System Monitor here.
                  </p>
                  <button
                    type="button"
                    className="os-mobile-widgets-empty-action"
                    onClick={openWidgetSettings}
                  >
                    Open Widget Settings
                  </button>
                </div>
              ) : enabledWidgets.length === 0 ? (
                <div className="os-mobile-widgets-empty" role="status">
                  <span className="os-mobile-widgets-empty-icon" aria-hidden>
                    <FontAwesomeIcon icon={faTableCells} />
                  </span>
                  <p className="os-mobile-widgets-empty-title">
                    No widgets enabled
                  </p>
                  <p className="os-mobile-widgets-empty-copy">
                    Turn on Weather, World Clock, Calendar, Focus Timer, or
                    System Monitor in Settings → Widgets.
                  </p>
                  <button
                    type="button"
                    className="os-mobile-widgets-empty-action"
                    onClick={openWidgetSettings}
                  >
                    Open Widget Settings
                  </button>
                </div>
              ) : (
                <div className="os-mobile-widgets-stack">
                  {enabledWidgets.map((widgetId, index) => {
                    const meta = WIDGET_CENTER_META[widgetId]
                    const secondary = widgetId === 'systemMonitor'
                    return (
                      <motion.section
                        key={widgetId}
                        className={`os-mobile-widgets-card${
                          secondary
                            ? ' os-mobile-widgets-card--secondary'
                            : ''
                        }`}
                        aria-label={meta.label}
                        initial={reduced ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : {
                                duration: MOTION.smooth / 1000,
                                delay: Math.min(index, 4) * 0.045,
                                ease: [0.22, 1, 0.36, 1],
                              }
                        }
                      >
                        {renderWidget(widgetId)}
                      </motion.section>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
