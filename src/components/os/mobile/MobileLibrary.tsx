import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP, MOTION } from '../../../os/designTokens'
import {
  filterMobileLibraryApps,
  groupMobileLibraryApps,
  listMobileLibraryApps,
  mobileAppShortLabel,
} from '../../../os/mobileApps'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MacDockIcon from '../icons/MacDockIcon'

type MobileLibraryProps = {
  open: boolean
  onClose: () => void
  onOpenApp: (id: AppId) => void
}

export default function MobileLibrary({
  open,
  onClose,
  onOpenApp,
}: MobileLibraryProps) {
  const { windows } = useWindowManager()
  const reduced = useOsReducedMotion()
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const registryApps = useMemo(() => listMobileLibraryApps(), [])
  const filteredApps = useMemo(
    () => filterMobileLibraryApps(registryApps, query),
    [query, registryApps],
  )
  const groupedApps = useMemo(
    () => groupMobileLibraryApps(filteredApps),
    [filteredApps],
  )
  const searching = query.trim().length > 0

  useEffect(() => {
    if (!open) return
    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus()
    })
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, open])

  return (
    <AnimatePresence
      onExitComplete={() => {
        setQuery('')
      }}
    >
      {open ? (
        <motion.div
          className="os-mobile-library-root"
          role="dialog"
          aria-label="App Library"
          data-os-overlay="true"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1, pointerEvents: 'auto' }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={reduced ? { duration: 0 } : { duration: MOTION.fast / 1000 }}
        >
          <button
            type="button"
            className="os-mobile-library-backdrop"
            aria-label="Close App Library"
            onClick={onClose}
          />
          <motion.div
            className="os-mobile-library-sheet"
            initial={reduced ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={
              reduced
                ? { opacity: 0, pointerEvents: 'none' }
                : { y: 24, opacity: 0, pointerEvents: 'none' }
            }
            transition={
              reduced
                ? { duration: 0 }
                : { duration: MOTION.smooth / 1000, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <header className="os-mobile-library-header">
              <h2>App Library</h2>
              <button
                type="button"
                className="os-mobile-cc-close"
                aria-label="Close"
                onClick={onClose}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </header>

            <label className="os-mobile-library-search">
              <span className="os-mobile-library-search-icon" aria-hidden>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </span>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search apps"
                aria-label="Search apps"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </label>

            {filteredApps.length === 0 ? (
              <p className="os-mobile-library-empty" role="status">
                No apps match “{query.trim()}”.
              </p>
            ) : searching ? (
              <ul className="os-mobile-library-grid" aria-label="Search results">
                {filteredApps.map((id) => (
                  <LibraryAppButton
                    key={id}
                    id={id}
                    running={windows[id].open}
                    onOpen={() => {
                      onOpenApp(id)
                      onClose()
                    }}
                  />
                ))}
              </ul>
            ) : (
              <div className="os-mobile-library-groups">
                {groupedApps.map((group) => (
                  <section
                    key={group.id}
                    className="os-mobile-library-group"
                    aria-labelledby={`mobile-library-${group.id}`}
                  >
                    <h3
                      id={`mobile-library-${group.id}`}
                      className="os-mobile-library-group-title"
                    >
                      {group.label}
                    </h3>
                    <ul className="os-mobile-library-grid">
                      {group.apps.map((id) => (
                        <LibraryAppButton
                          key={id}
                          id={id}
                          running={windows[id].open}
                          onOpen={() => {
                            onOpenApp(id)
                            onClose()
                          }}
                        />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function LibraryAppButton({
  id,
  running,
  onOpen,
}: {
  id: AppId
  running: boolean
  onOpen: () => void
}) {
  const app = APP_BY_ID[id]
  return (
    <li>
      <button
        type="button"
        className="os-mobile-app-icon"
        aria-label={mobileAppShortLabel(id)}
        onClick={onOpen}
      >
        <span className="os-mobile-app-glyph">
          <MacDockIcon kind={app.macIcon} size={ICON_APP.home} />
          {running ? (
            <span className="os-mobile-app-running" aria-hidden />
          ) : null}
        </span>
        <span className="os-mobile-app-label">{mobileAppShortLabel(id)}</span>
      </button>
    </li>
  )
}
