import {
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion } from 'motion/react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import type { LaunchpadController } from '../../../hooks/useLaunchpad'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import {
  LAUNCHPAD_CATEGORIES,
  type LaunchpadCategoryId,
} from '../../../os/launchpad'
import type { AppMeta } from '../../../os/apps'
import { EASE_OUT, ICON_APP, MOTION } from '../../../os/designTokens'
import MacDockIcon from '../icons/MacDockIcon'

type LaunchpadProps = {
  controller: LaunchpadController
}

function AppTile({
  app,
  index,
  selected,
  reduced,
  onHover,
  onLaunch,
}: {
  app: AppMeta
  index: number
  selected: boolean
  reduced: boolean
  onHover: (index: number) => void
  onLaunch: (app: AppMeta) => void
}) {
  return (
    <motion.button
      type="button"
      id={`os-launchpad-app-${app.id}`}
      role="option"
      aria-selected={selected}
      data-launchpad-index={index}
      className={`os-launchpad-tile${selected ? ' os-launchpad-tile--selected' : ''}`}
      onMouseEnter={() => onHover(index)}
      onClick={() => onLaunch(app)}
      initial={reduced ? false : { opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration: MOTION.normal / 1000,
              delay: Math.min(index, 6) * 0.012,
              ease: EASE_OUT,
            }
      }
    >
      <span className="os-launchpad-tile-icon" aria-hidden>
        <MacDockIcon kind={app.macIcon} size={ICON_APP.dock} />
      </span>
      <span className="os-launchpad-tile-label">{app.title}</span>
    </motion.button>
  )
}

export default function Launchpad({ controller }: LaunchpadProps) {
  const {
    open,
    query,
    setQuery,
    category,
    setCategory,
    selectedIndex,
    setSelectedIndex,
    apps,
    recentApps,
    gridColumns,
    setGridColumns,
    searchFocusRequest,
    closeLaunchpad,
    launchApp,
    confirmSelection,
  } = controller

  const reduced = useOsReducedMotion()
  const labelId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const showRecent =
    category === 'all' && query.trim().length === 0 && recentApps.length > 0
  const showEmpty = apps.length === 0
  const activeId =
    apps[selectedIndex] != null
      ? `os-launchpad-app-${apps[selectedIndex]!.id}`
      : undefined

  useEffect(() => {
    if (!open) return
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open, searchFocusRequest])

  useEffect(() => {
    if (!open) return
    const node = gridRef.current?.querySelector<HTMLElement>(
      `[data-launchpad-index="${selectedIndex}"]`,
    )
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, selectedIndex, apps])

  useLayoutEffect(() => {
    if (!open) return
    const node = gridRef.current
    if (!node) return

    const measure = () => {
      const styles = getComputedStyle(node)
      const template = styles.gridTemplateColumns
      const count = template.split(' ').filter(Boolean).length
      if (count > 0) setGridColumns(count)
    }

    measure()
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measure())
        : null
    observer?.observe(node)
    return () => observer?.disconnect()
  }, [open, apps.length, setGridColumns])

  if (!open) return null

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter'
    ) {
      event.preventDefault()
    }
  }

  const onSelectCategory = (id: LaunchpadCategoryId) => {
    setCategory(id)
    setSelectedIndex(0)
    inputRef.current?.focus()
  }

  return (
    <div
      className="os-launchpad-root"
      role="presentation"
      data-launchpad-overlay="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeLaunchpad()
      }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        data-os-overlay="true"
        data-launchpad-overlay="true"
        className="os-launchpad-panel"
        initial={reduced ? false : { opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: MOTION.normal / 1000, ease: EASE_OUT }
        }
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="os-launchpad-header">
          <div className="os-launchpad-heading">
            <h2 id={labelId} className="os-launchpad-title">
              Launchpad
            </h2>
            <p className="os-launchpad-subtitle">Applications</p>
          </div>

          <div className="os-launchpad-search">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="os-launchpad-search-icon"
              aria-hidden
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSelectedIndex(0)
              }}
              onKeyDown={onInputKeyDown}
              className="os-launchpad-search-input"
              placeholder="Search applications"
              aria-autocomplete="list"
              aria-controls="os-launchpad-grid"
              aria-activedescendant={activeId}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                className="os-launchpad-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('')
                  setSelectedIndex(0)
                  inputRef.current?.focus()
                }}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            ) : null}
          </div>

          <nav className="os-launchpad-categories" aria-label="Application categories">
            {LAUNCHPAD_CATEGORIES.map((item) => {
              const active = category === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`os-launchpad-category${
                    active ? ' os-launchpad-category--active' : ''
                  }`}
                  aria-pressed={active}
                  onClick={() => onSelectCategory(item.id)}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </header>

        <div className="os-launchpad-body">
          {showRecent ? (
            <section
              role="region"
              className="os-launchpad-section"
              aria-label="Recently used applications"
            >
              <h3 className="os-launchpad-section-title">Recently Used</h3>
              <div className="os-launchpad-recent">
                {recentApps.map((app) => (
                  <button
                    key={`recent-${app.id}`}
                    type="button"
                    className="os-launchpad-recent-item"
                    onClick={() => launchApp(app.id)}
                  >
                    <MacDockIcon kind={app.macIcon} size={ICON_APP.gridSm} />
                    <span>{app.shortLabel}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <section className="os-launchpad-section" aria-label="Applications">
            {!showRecent ? (
              <h3 className="os-launchpad-section-title">
                {category === 'all'
                  ? 'All Applications'
                  : LAUNCHPAD_CATEGORIES.find((c) => c.id === category)?.label}
              </h3>
            ) : (
              <h3 className="os-launchpad-section-title">All Applications</h3>
            )}

            {showEmpty ? (
              <div className="os-launchpad-empty">
                <p className="os-launchpad-empty-title">No applications</p>
                <p className="os-launchpad-empty-copy">
                  {query.trim()
                    ? `Nothing matched “${query.trim()}”. Try another name.`
                    : 'No applications in this category.'}
                </p>
              </div>
            ) : (
              <div
                id="os-launchpad-grid"
                ref={gridRef}
                className="os-launchpad-grid"
                role="listbox"
                aria-label="Application grid"
                aria-activedescendant={activeId}
                style={{ ['--launchpad-cols' as string]: String(gridColumns) }}
              >
                {apps.map((app, index) => (
                  <AppTile
                    key={app.id}
                    app={app}
                    index={index}
                    selected={index === selectedIndex}
                    reduced={reduced}
                    onHover={setSelectedIndex}
                    onLaunch={(item) => launchApp(item.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="os-launchpad-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <kbd>←</kbd>
            <kbd>→</kbd> navigate
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
          <button
            type="button"
            className="os-launchpad-footer-confirm"
            disabled={apps.length === 0}
            onClick={confirmSelection}
          >
            Open
          </button>
        </footer>
      </motion.div>
    </div>
  )
}
