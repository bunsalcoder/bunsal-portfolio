import {
  faClockRotateLeft,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion } from 'motion/react'
import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { useOsViewport } from '../../../hooks/useOsViewport'
import type { SpotlightSearchController } from '../../../hooks/useSpotlightSearch'
import {
  SEARCH_CATEGORY_LABELS,
  type RankedSearchResult,
  type SearchCategoryGroup,
  type SearchIcon,
} from '../../../os/search'
import { EASE_OUT, ICON_APP, MOTION } from '../../../os/designTokens'
import MacDockIcon from '../icons/MacDockIcon'

type SpotlightSearchProps = {
  controller: SpotlightSearchController
}

function ResultIcon({ icon }: { icon: SearchIcon }) {
  if (icon.type === 'mac') {
    return <MacDockIcon kind={icon.kind} size={ICON_APP.list} />
  }
  return (
    <span className="os-spotlight-fa-icon" aria-hidden>
      <FontAwesomeIcon icon={icon.icon} />
    </span>
  )
}

function categoryBadge(category: RankedSearchResult['category']) {
  switch (category) {
    case 'application':
      return 'App'
    case 'project':
      return 'Project'
    case 'navigation':
      return 'Nav'
    case 'action':
      return 'Action'
    default: {
      const _exhaustive: never = category
      return _exhaustive
    }
  }
}

function ResultRow({
  item,
  index,
  selected,
  onHover,
  onSelect,
}: {
  item: RankedSearchResult
  index: number
  selected: boolean
  onHover: (index: number) => void
  onSelect: (item: RankedSearchResult) => void
}) {
  return (
    <button
      type="button"
      id={`os-spotlight-option-${item.id}`}
      role="option"
      aria-selected={selected}
      data-spotlight-index={index}
      className={`os-spotlight-result ${selected ? 'os-spotlight-result--selected' : ''}`}
      onMouseEnter={() => onHover(index)}
      onClick={() => onSelect(item)}
    >
      <span className="os-spotlight-result-icon">
        <ResultIcon icon={item.icon} />
      </span>
      <span className="os-spotlight-result-copy">
        <span className="os-spotlight-result-title">{item.title}</span>
        <span className="os-spotlight-result-desc">{item.description}</span>
      </span>
      <span className="os-spotlight-result-badge">{categoryBadge(item.category)}</span>
    </button>
  )
}

function ResultGroup({
  group,
  items,
  flat,
  selectedIndex,
  onHover,
  onSelect,
}: {
  group: SearchCategoryGroup
  items: RankedSearchResult[]
  flat: RankedSearchResult[]
  selectedIndex: number
  onHover: (index: number) => void
  onSelect: (item: RankedSearchResult) => void
}) {
  if (items.length === 0) return null
  return (
    <section className="os-spotlight-group" aria-label={SEARCH_CATEGORY_LABELS[group]}>
      <h3 className="os-spotlight-group-title">{SEARCH_CATEGORY_LABELS[group]}</h3>
      <div className="os-spotlight-group-list">
        {items.map((item) => {
          const index = flat.findIndex((entry) => entry.id === item.id)
          return (
            <ResultRow
              key={item.id}
              item={item}
              index={index}
              selected={index === selectedIndex}
              onHover={onHover}
              onSelect={onSelect}
            />
          )
        })}
      </div>
    </section>
  )
}

export default function SpotlightSearch({ controller }: SpotlightSearchProps) {
  const {
    open,
    query,
    setQuery,
    selectedIndex,
    setSelectedIndex,
    grouped,
    flatResults,
    recent,
    closeSpotlight,
    selectResult,
    clearRecent,
    confirmSelection,
  } = controller

  const reduced = useOsReducedMotion()
  const viewport = useOsViewport()
  const isMobile = viewport === 'mobile'
  const labelId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const activeId =
    flatResults[selectedIndex] != null
      ? `os-spotlight-option-${flatResults[selectedIndex]!.id}`
      : undefined

  useEffect(() => {
    if (!open) return
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-spotlight-index="${selectedIndex}"]`,
    )
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, selectedIndex, flatResults])

  if (!open) return null

  const showRecent = normalizeEmpty(query) && recent.length > 0
  const showEmptyQuery = normalizeEmpty(query) && recent.length === 0
  const showNoResults = !normalizeEmpty(query) && flatResults.length === 0

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter') {
      // Global capture handler also listens; keep default prevented once.
      event.preventDefault()
    }
  }

  return (
    <div
      className="os-spotlight-root"
      role="presentation"
      data-spotlight-overlay="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeSpotlight()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        data-os-overlay="true"
        data-spotlight-overlay="true"
        className="os-spotlight-panel"
        initial={reduced ? false : { opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: MOTION.normal / 1000, ease: EASE_OUT }
        }
      >
        <p id={labelId} className="sr-only">
          Spotlight Search
        </p>

        <div className="os-spotlight-input-row">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="os-spotlight-input-icon"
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
            className="os-spotlight-input"
            placeholder="Search apps, projects, actions…"
            aria-label="Search apps, projects, and actions"
            aria-autocomplete="list"
            aria-controls="os-spotlight-results"
            aria-activedescendant={activeId}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              className="os-spotlight-clear"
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

        <div
          id="os-spotlight-results"
          ref={listRef}
          className="os-spotlight-results"
          role="listbox"
          aria-label="Search results"
        >
          {showEmptyQuery ? (
            <div className="os-spotlight-empty">
              <p className="os-spotlight-empty-title">
                {isMobile ? 'Search apps, projects, and more' : 'Search BUNSAL OS'}
              </p>
              <p className="os-spotlight-empty-copy">
                {isMobile
                  ? 'Tap a result to open'
                  : 'Find applications, projects, portfolio destinations, and desktop actions. Press Esc to close.'}
              </p>
            </div>
          ) : null}

          {showRecent ? (
            <section className="os-spotlight-group" aria-label="Recent searches">
              <div className="os-spotlight-group-header">
                <h3 className="os-spotlight-group-title">Recent</h3>
                <button
                  type="button"
                  className="os-spotlight-clear-recent"
                  onClick={clearRecent}
                >
                  Clear
                </button>
              </div>
              <div className="os-spotlight-group-list">
                {recent.map((entry) => (
                  <button
                    key={`${entry.query}-${entry.at}`}
                    type="button"
                    className="os-spotlight-result os-spotlight-result--recent"
                    onClick={() => {
                      setQuery(entry.query)
                      setSelectedIndex(0)
                      inputRef.current?.focus()
                    }}
                  >
                    <span className="os-spotlight-result-icon os-spotlight-result-icon--muted">
                      <FontAwesomeIcon icon={faClockRotateLeft} />
                    </span>
                    <span className="os-spotlight-result-copy">
                      <span className="os-spotlight-result-title">{entry.query}</span>
                      <span className="os-spotlight-result-desc">
                        {entry.result
                          ? `Last opened · ${entry.result.title}`
                          : 'Recent search'}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {showNoResults ? (
            <div className="os-spotlight-empty">
              <p className="os-spotlight-empty-title">No results</p>
              <p className="os-spotlight-empty-copy">
                Nothing matched “{query.trim()}”. Try another name, technology, or
                action.
              </p>
            </div>
          ) : null}

          {!normalizeEmpty(query) && flatResults.length > 0 ? (
            <>
              <ResultGroup
                group="top"
                items={grouped.top}
                flat={flatResults}
                selectedIndex={selectedIndex}
                onHover={setSelectedIndex}
                onSelect={selectResult}
              />
              <ResultGroup
                group="applications"
                items={grouped.applications}
                flat={flatResults}
                selectedIndex={selectedIndex}
                onHover={setSelectedIndex}
                onSelect={selectResult}
              />
              <ResultGroup
                group="projects"
                items={grouped.projects}
                flat={flatResults}
                selectedIndex={selectedIndex}
                onHover={setSelectedIndex}
                onSelect={selectResult}
              />
              <ResultGroup
                group="navigation"
                items={grouped.navigation}
                flat={flatResults}
                selectedIndex={selectedIndex}
                onHover={setSelectedIndex}
                onSelect={selectResult}
              />
              <ResultGroup
                group="actions"
                items={grouped.actions}
                flat={flatResults}
                selectedIndex={selectedIndex}
                onHover={setSelectedIndex}
                onSelect={selectResult}
              />
            </>
          ) : null}
        </div>

        <div
          className={`os-spotlight-footer${isMobile ? ' os-spotlight-footer--touch' : ''}`}
        >
          {isMobile ? null : (
            <>
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> navigate
              </span>
              <span>
                <kbd>Enter</kbd> open
              </span>
              <span>
                <kbd>Esc</kbd> close
              </span>
            </>
          )}
          <button
            type="button"
            className="os-spotlight-footer-confirm"
            disabled={flatResults.length === 0}
            aria-disabled={flatResults.length === 0}
            tabIndex={flatResults.length === 0 ? -1 : 0}
            onClick={confirmSelection}
          >
            Open
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function normalizeEmpty(query: string) {
  return query.trim().replace(/\s+/g, ' ').length === 0
}
