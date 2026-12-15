import {
  faBorderAll,
  faExpand,
  faMinus,
  faPlus,
  faTrash,
  faWindowMaximize,
  faWindowRestore,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion } from 'motion/react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import type { MissionControlController } from '../../../hooks/useMissionControl'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import type { AppId } from '../../../os/types'
import type { DesktopId, VirtualDesktop } from '../../../os/virtualDesktops'
import { EASE_OUT, ICON_APP, MOTION } from '../../../os/designTokens'
import MacDockIcon from '../icons/MacDockIcon'

type MissionControlProps = {
  controller: MissionControlController
  onOpenLaunchpad: () => void
}

function WindowPreviewCard({
  id,
  index,
  selected,
  minimized,
  maximized,
  aspectRatio,
  isActive,
  desktopName,
  desktops,
  desktopId,
  reduced,
  onHover,
  onFocusWindow,
  onMinimize,
  onMaximize,
  onClose,
  onMoveToDesktop,
}: {
  id: AppId
  index: number
  selected: boolean
  minimized: boolean
  maximized: boolean
  aspectRatio: number
  isActive: boolean
  desktopName: string
  desktops: VirtualDesktop[]
  desktopId: DesktopId
  reduced: boolean
  onHover: (index: number) => void
  onFocusWindow: (id: AppId) => void
  onMinimize: (id: AppId) => void
  onMaximize: (id: AppId) => void
  onClose: (id: AppId) => void
  onMoveToDesktop: (id: AppId, desktopId: DesktopId) => void
}) {
  const meta = APP_BY_ID[id]
  const ratio = Math.min(2.2, Math.max(0.7, aspectRatio))
  const otherDesktops = desktops.filter((desk) => desk.id !== desktopId)

  const stop = (event: ReactMouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <motion.div
      id={`os-mission-window-${id}`}
      role="option"
      aria-selected={selected}
      aria-label={`${meta.title}${minimized ? ', minimized' : ''}${maximized ? ', maximized' : ''}${isActive ? ', frontmost' : ''}, ${desktopName}`}
      data-mission-index={index}
      data-mission-app={id}
      data-mission-desktop={desktopId}
      data-minimized={minimized ? 'true' : 'false'}
      data-maximized={maximized ? 'true' : 'false'}
      data-active={isActive ? 'true' : 'false'}
      tabIndex={selected ? 0 : -1}
      className={`os-mission-card${selected ? ' os-mission-card--selected' : ''}${minimized ? ' os-mission-card--minimized' : ''}`}
      onMouseEnter={() => onHover(index)}
      onClick={() => onFocusWindow(id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onFocusWindow(id)
        }
      }}
      initial={reduced ? false : { opacity: 0, y: 10, scale: 0.97 }}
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
      <div className="os-mission-card-chrome">
        <span className="os-mission-card-identity">
          <span className="os-mission-card-icon" aria-hidden>
            <MacDockIcon kind={meta.macIcon} size={ICON_APP.title} />
          </span>
          <span className="os-mission-card-titles">
            <span className="os-mission-card-app">{meta.title}</span>
            <span className="os-mission-card-window-title">{desktopName}</span>
          </span>
        </span>
        <span className="os-mission-card-actions" role="group" aria-label={`${meta.title} window actions`}>
          {minimized ? (
            <button
              type="button"
              className="os-mission-action"
              aria-label={`Restore ${meta.title}`}
              title="Restore"
              onClick={(event) => {
                stop(event)
                onFocusWindow(id)
              }}
            >
              <FontAwesomeIcon icon={faWindowRestore} />
            </button>
          ) : (
            <button
              type="button"
              className="os-mission-action"
              aria-label={`Minimize ${meta.title}`}
              title="Minimize"
              onClick={(event) => {
                stop(event)
                onMinimize(id)
              }}
            >
              <FontAwesomeIcon icon={faMinus} />
            </button>
          )}
          <button
            type="button"
            className="os-mission-action"
            aria-label={
              maximized ? `Restore ${meta.title}` : `Maximize ${meta.title}`
            }
            title={maximized ? 'Restore' : 'Maximize'}
            onClick={(event) => {
              stop(event)
              onMaximize(id)
            }}
          >
            <FontAwesomeIcon icon={maximized ? faWindowRestore : faExpand} />
          </button>
          <button
            type="button"
            className="os-mission-action os-mission-action--danger"
            aria-label={`Close ${meta.title}`}
            title="Close"
            onClick={(event) => {
              stop(event)
              onClose(id)
            }}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </span>
      </div>

      <div
        className="os-mission-preview"
        style={{ aspectRatio: `${ratio}` }}
        aria-hidden
      >
        <div className="os-mission-preview-frame">
          <div className="os-mission-preview-titlebar">
            <span className="os-mission-preview-lights">
              <span className="os-mission-preview-light os-mission-preview-light--close" />
              <span className="os-mission-preview-light os-mission-preview-light--min" />
              <span className="os-mission-preview-light os-mission-preview-light--max" />
            </span>
            <span className="os-mission-preview-title">{meta.title}</span>
          </div>
          <div className="os-mission-preview-body">
            <span className="os-mission-preview-glyph">
              <MacDockIcon kind={meta.macIcon} size={ICON_APP.gridSm + 4} />
            </span>
            <span className="os-mission-preview-name">{meta.title}</span>
            <span className="os-mission-preview-meta">
              {minimized
                ? 'Minimized'
                : maximized
                  ? 'Maximized'
                  : isActive
                    ? 'Frontmost'
                    : 'Open'}
            </span>
          </div>
        </div>
      </div>

      {otherDesktops.length > 0 ? (
        <label
          className="os-mission-move"
          onClick={stop}
          onMouseDown={stop}
        >
          <span className="os-mission-move-label">Move to</span>
          <select
            className="os-mission-move-select"
            aria-label={`Move ${meta.title} to desktop`}
            value=""
            onChange={(event) => {
              const next = event.target.value
              if (!next) return
              onMoveToDesktop(id, next)
              event.currentTarget.value = ''
            }}
          >
            <option value="" disabled>
              Choose desktop…
            </option>
            {otherDesktops.map((desk) => (
              <option key={desk.id} value={desk.id}>
                {desk.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </motion.div>
  )
}

function DesktopStrip({
  desktops,
  activeDesktopId,
  windowsByDesktop,
  canCreate,
  canRemove,
  reduced,
  onSelect,
  onCreate,
  onRename,
  onRemove,
}: {
  desktops: VirtualDesktop[]
  activeDesktopId: DesktopId
  windowsByDesktop: Map<DesktopId, AppId[]>
  canCreate: boolean
  canRemove: boolean
  reduced: boolean
  onSelect: (id: DesktopId) => void
  onCreate: () => void
  onRename: (id: DesktopId, name: string) => void
  onRemove: (id: DesktopId) => void
}) {
  const [editingId, setEditingId] = useState<DesktopId | null>(null)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editingId) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editingId])

  const commitRename = (id: DesktopId) => {
    onRename(id, draft)
    setEditingId(null)
  }

  return (
    <div className="os-mission-spaces" aria-label="Virtual desktops">
      <div className="os-mission-spaces-scroll">
        {desktops.map((desk, index) => {
          const apps = windowsByDesktop.get(desk.id) ?? []
          const active = desk.id === activeDesktopId
          const editing = editingId === desk.id
          return (
            <div
              key={desk.id}
              className={`os-mission-space${active ? ' os-mission-space--active' : ''}`}
              data-desktop-id={desk.id}
              data-desktop-active={active ? 'true' : 'false'}
            >
              <button
                type="button"
                className="os-mission-space-hit"
                aria-label={`${desk.name}, desktop ${index + 1}${active ? ', active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => onSelect(desk.id)}
              >
                <span className="os-mission-space-preview" aria-hidden>
                  {apps.length === 0 ? (
                    <span className="os-mission-space-empty">Empty</span>
                  ) : (
                    apps.slice(0, 4).map((appId) => (
                      <span key={appId} className="os-mission-space-app">
                        <MacDockIcon
                          kind={APP_BY_ID[appId].macIcon}
                          size={ICON_APP.inline}
                        />
                      </span>
                    ))
                  )}
                </span>
                <span className="os-mission-space-meta">
                  <span className="os-mission-space-index">{index + 1}</span>
                  {editing ? (
                    <form
                      className="os-mission-space-rename"
                      onClick={(event) => event.stopPropagation()}
                      onSubmit={(event: FormEvent) => {
                        event.preventDefault()
                        commitRename(desk.id)
                      }}
                    >
                      <input
                        ref={inputRef}
                        className="os-mission-space-input"
                        value={draft}
                        maxLength={40}
                        aria-label={`Rename ${desk.name}`}
                        onChange={(event) => setDraft(event.target.value)}
                        onBlur={() => commitRename(desk.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape') {
                            event.preventDefault()
                            setEditingId(null)
                          }
                        }}
                      />
                    </form>
                  ) : (
                    <span className="os-mission-space-name">{desk.name}</span>
                  )}
                </span>
              </button>
              <div className="os-mission-space-actions">
                <button
                  type="button"
                  className="os-mission-space-action"
                  aria-label={`Rename ${desk.name}`}
                  title="Rename"
                  onClick={() => {
                    setEditingId(desk.id)
                    setDraft(desk.name)
                  }}
                >
                  Rename
                </button>
                {canRemove ? (
                  <button
                    type="button"
                    className="os-mission-space-action os-mission-space-action--danger"
                    aria-label={`Remove ${desk.name}`}
                    title="Remove desktop"
                    onClick={() => onRemove(desk.id)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                ) : null}
              </div>
              {!reduced && active ? (
                <span className="os-mission-space-active-dot" aria-hidden />
              ) : null}
            </div>
          )
        })}
        {canCreate ? (
          <button
            type="button"
            className="os-mission-space-add"
            aria-label="New Desktop"
            onClick={onCreate}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>New</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default function MissionControl({
  controller,
  onOpenLaunchpad,
}: MissionControlProps) {
  const {
    open,
    session,
    selectedIndex,
    setSelectedIndex,
    setGridColumns,
    visibleEntries,
    minimizedEntries,
    navEntries,
    closeMissionControl,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    closeWindow,
    desktops,
    activeDesktopId,
    switchDesktop,
    createDesktop,
    renameDesktop,
    removeDesktop,
    moveWindowToDesktop,
    canCreateDesktop,
    canRemoveDesktop,
    entries,
  } = controller

  const reduced = useOsReducedMotion()
  const labelId = useId()
  const confirmTitleId = `${labelId}-confirm-title`
  const confirmDescId = `${labelId}-confirm-desc`
  const gridRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const cancelRemoveRef = useRef<HTMLButtonElement>(null)
  const [pendingRemove, setPendingRemove] = useState<{
    id: DesktopId
    name: string
    openCount: number
  } | null>(null)
  const [confirmWhileOpen, setConfirmWhileOpen] = useState(open)
  if (open !== confirmWhileOpen) {
    setConfirmWhileOpen(open)
    if (!open) setPendingRemove(null)
  }

  const showEmpty = navEntries.length === 0
  const activeId =
    navEntries[selectedIndex] != null
      ? `os-mission-window-${navEntries[selectedIndex]!.id}`
      : undefined

  const windowsByDesktop = useMemo(() => {
    const map = new Map<DesktopId, AppId[]>()
    for (const desk of desktops) map.set(desk.id, [])
    for (const entry of entries) {
      const list = map.get(entry.desktopId)
      if (list) list.push(entry.id)
    }
    return map
  }, [desktops, entries])

  useEffect(() => {
    if (!pendingRemove) return
    cancelRemoveRef.current?.focus()
  }, [pendingRemove])

  useEffect(() => {
    if (!open || !pendingRemove) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setPendingRemove(null)
        return
      }
      if (event.key !== 'Tab') return
      const dialog = document.querySelector('[data-os-mission-confirm]')
      if (!(dialog instanceof HTMLElement)) return
      const buttons = [
        ...dialog.querySelectorAll<HTMLButtonElement>('button:not([disabled])'),
      ]
      if (buttons.length === 0) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (!first || !last) return
      const active = document.activeElement
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [open, pendingRemove])

  useEffect(() => {
    if (!open || pendingRemove) return
    const id = window.requestAnimationFrame(() => {
      const node = gridRef.current?.querySelector<HTMLElement>(
        `[data-mission-index="${selectedIndex}"]`,
      )
      node?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open, pendingRemove, selectedIndex, session])

  useEffect(() => {
    if (!open) return
    const node = gridRef.current?.querySelector<HTMLElement>(
      `[data-mission-index="${selectedIndex}"]`,
    )
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, selectedIndex, navEntries])

  useLayoutEffect(() => {
    if (!open || showEmpty) return
    const body = gridRef.current
    if (!body) return
    const node = body.querySelector<HTMLElement>('.os-mission-grid')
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
  }, [open, navEntries.length, setGridColumns, showEmpty])

  if (!open) return null

  const requestRemove = (id: DesktopId) => {
    const desk = desktops.find((item) => item.id === id)
    if (!desk) return
    const openCount = windowsByDesktop.get(id)?.length ?? 0
    if (openCount > 0) {
      setPendingRemove({ id, name: desk.name, openCount })
      return
    }
    removeDesktop(id)
  }

  const confirmRemove = () => {
    if (!pendingRemove) return
    const { id } = pendingRemove
    setPendingRemove(null)
    removeDesktop(id)
  }

  const renderCard = (
    entry: (typeof navEntries)[number],
    index: number,
  ) => (
    <WindowPreviewCard
      key={entry.id}
      id={entry.id}
      index={index}
      selected={index === selectedIndex}
      minimized={entry.minimized}
      maximized={entry.maximized}
      aspectRatio={entry.aspectRatio}
      isActive={entry.isActive}
      desktopName={entry.desktopName}
      desktops={desktops}
      desktopId={entry.desktopId}
      reduced={reduced}
      onHover={setSelectedIndex}
      onFocusWindow={focusWindow}
      onMinimize={minimizeWindow}
      onMaximize={maximizeWindow}
      onClose={closeWindow}
      onMoveToDesktop={moveWindowToDesktop}
    />
  )

  return (
    <div
      key={session}
      className="os-mission-control-root"
      role="presentation"
      data-mission-control-overlay="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeMissionControl()
      }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        data-os-overlay="true"
        className="os-mission-control-panel"
        initial={reduced ? false : { opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: MOTION.normal / 1000, ease: EASE_OUT }
        }
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header
          className="os-mission-header"
          inert={pendingRemove ? true : undefined}
        >
          <div className="os-mission-heading">
            <span className="os-mission-heading-icon" aria-hidden>
              <FontAwesomeIcon icon={faBorderAll} />
            </span>
            <div>
              <h2 id={labelId} className="os-mission-title">
                Mission Control
              </h2>
              <p className="os-mission-subtitle">
                {showEmpty
                  ? 'No open windows'
                  : `${navEntries.length} open window${navEntries.length === 1 ? '' : 's'} · ${desktops.length} desktop${desktops.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="os-mission-close"
            aria-label="Close Mission Control"
            onClick={closeMissionControl}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </header>

        <div inert={pendingRemove ? true : undefined}>
          <DesktopStrip
            desktops={desktops}
            activeDesktopId={activeDesktopId}
            windowsByDesktop={windowsByDesktop}
            canCreate={canCreateDesktop}
            canRemove={canRemoveDesktop}
            reduced={reduced}
            onSelect={switchDesktop}
            onCreate={createDesktop}
            onRename={renameDesktop}
            onRemove={requestRemove}
          />
        </div>

        <div
          className="os-mission-body"
          ref={gridRef}
          inert={pendingRemove ? true : undefined}
        >
          {showEmpty ? (
            <div className="os-mission-empty" role="status">
              <span className="os-mission-empty-icon" aria-hidden>
                <FontAwesomeIcon icon={faWindowMaximize} />
              </span>
              <h3 className="os-mission-empty-title">No windows open</h3>
              <p className="os-mission-empty-copy">
                Open an application from Launchpad or the Dock to see it here.
              </p>
              <button
                type="button"
                className="os-mission-empty-action"
                onClick={() => {
                  closeMissionControl()
                  onOpenLaunchpad()
                }}
              >
                Open Launchpad
              </button>
            </div>
          ) : (
            <div
              className="os-mission-sections"
              role="listbox"
              aria-labelledby={labelId}
              aria-activedescendant={activeId}
            >
              {visibleEntries.length > 0 ? (
                <section className="os-mission-section" aria-label="Open windows">
                  <h3 className="os-mission-section-title">Open Windows</h3>
                  <div className="os-mission-grid">
                    {visibleEntries.map((entry, localIndex) =>
                      renderCard(entry, localIndex),
                    )}
                  </div>
                </section>
              ) : null}

              {minimizedEntries.length > 0 ? (
                <section
                  className="os-mission-section"
                  aria-label="Minimized windows"
                >
                  <h3 className="os-mission-section-title">Minimized</h3>
                  <div className="os-mission-grid">
                    {minimizedEntries.map((entry, localIndex) =>
                      renderCard(entry, visibleEntries.length + localIndex),
                    )}
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </div>

        <footer
          className="os-mission-footer"
          inert={pendingRemove ? true : undefined}
        >
          <span>
            <kbd>Esc</kbd> close
          </span>
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <kbd>←</kbd>
            <kbd>→</kbd> navigate
          </span>
          <span className="os-mission-footer-confirm">
            <kbd>Enter</kbd> focus window
          </span>
        </footer>

        {pendingRemove ? (
          <div className="os-mission-confirm-layer">
            <div
              className="os-mission-confirm-backdrop"
              onMouseDown={() => setPendingRemove(null)}
            />
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={confirmTitleId}
              aria-describedby={confirmDescId}
              data-os-mission-confirm=""
              className="os-mission-confirm"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <h3 id={confirmTitleId} className="os-mission-confirm-title">
                Remove “{pendingRemove.name}”?
              </h3>
              <p id={confirmDescId} className="os-mission-confirm-copy">
                Its {pendingRemove.openCount} open window
                {pendingRemove.openCount === 1 ? '' : 's'} will move to an
                adjacent desktop.
              </p>
              <div className="os-mission-confirm-actions">
                <button
                  ref={cancelRemoveRef}
                  type="button"
                  className="os-mission-confirm-cancel"
                  onClick={() => setPendingRemove(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="os-mission-confirm-remove"
                  onClick={confirmRemove}
                >
                  Remove Desktop
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </motion.div>
    </div>
  )
}
