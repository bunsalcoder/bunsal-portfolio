import { faHouse, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP, MOTION } from '../../../os/designTokens'
import { mobileAppTitle } from '../../../os/mobileApps'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MacDockIcon from '../icons/MacDockIcon'

type MobileAppSwitcherProps = {
  open: boolean
  onClose: () => void
  onHome: () => void
  onSelect: (id: AppId) => void
}

export default function MobileAppSwitcher({
  open,
  onClose,
  onHome,
  onSelect,
}: MobileAppSwitcherProps) {
  const { openAppIds, closeApp, windows } = useWindowManager()
  const reduced = useOsReducedMotion()
  const apps = openAppIds

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="os-mobile-switcher-root"
          role="dialog"
          aria-label="App Switcher"
          data-os-overlay="true"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: MOTION.fast / 1000 }}
        >
          <button
            type="button"
            className="os-mobile-switcher-backdrop"
            aria-label="Dismiss App Switcher"
            onClick={onClose}
          />

          <div className="os-mobile-switcher-sheet">
            <header className="os-mobile-switcher-header">
              <p className="os-mobile-switcher-title">Multitasking</p>
              <button
                type="button"
                className="os-mobile-nav-btn"
                aria-label="Home"
                onClick={onHome}
              >
                <FontAwesomeIcon icon={faHouse} aria-hidden />
                Home
              </button>
            </header>

            {apps.length === 0 ? (
              <p className="os-mobile-switcher-empty">No open apps</p>
            ) : (
              <ul className="os-mobile-switcher-list">
                {apps.map((id, index) => {
                  const app = APP_BY_ID[id]
                  const minimized = windows[id].minimized
                  return (
                    <motion.li
                      key={id}
                      className="os-mobile-switcher-card"
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              delay: index * 0.03,
                              duration: MOTION.normal / 1000,
                            }
                      }
                    >
                      <button
                        type="button"
                        className="os-mobile-switcher-select"
                        onClick={() => onSelect(id)}
                        aria-label={`Open ${mobileAppTitle(id)}`}
                      >
                        <span className="os-mobile-switcher-preview" aria-hidden>
                          <MacDockIcon kind={app.macIcon} size={ICON_APP.dock} />
                        </span>
                        <span className="os-mobile-switcher-meta">
                          <span className="os-mobile-switcher-name">
                            {mobileAppTitle(id)}
                          </span>
                          <span className="os-mobile-switcher-state">
                            {minimized ? 'Background' : 'Active'}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="os-mobile-switcher-close"
                        aria-label={`Close ${mobileAppTitle(id)}`}
                        onClick={() => closeApp(id)}
                      >
                        <FontAwesomeIcon icon={faXmark} />
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
