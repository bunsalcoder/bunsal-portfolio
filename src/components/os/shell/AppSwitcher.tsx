import { motion } from 'motion/react'
import { useEffect, useId, useRef } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import type { AppId } from '../../../os/types'
import { EASE_OUT, ICON_APP, MOTION } from '../../../os/designTokens'
import MacDockIcon from '../icons/MacDockIcon'

type AppSwitcherProps = {
  open: boolean
  appIds: AppId[]
  selectedIndex: number
  session: number
  onSelectIndex: (index: number) => void
  onConfirm: (id: AppId) => void
  onCancel: () => void
}

export default function AppSwitcher({
  open,
  appIds,
  selectedIndex,
  session,
  onSelectIndex,
  onConfirm,
  onCancel,
}: AppSwitcherProps) {
  const reduced = useOsReducedMotion()
  const labelId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const safeIndex =
    appIds.length === 0
      ? 0
      : ((selectedIndex % appIds.length) + appIds.length) % appIds.length

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-switcher-index="${safeIndex}"]`,
    )
    node?.focus()
  }, [open, safeIndex, session])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onCancel()
        return
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        const id = appIds[safeIndex]
        if (id) onConfirm(id)
        return
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault()
        if (appIds.length === 0) return
        onSelectIndex((safeIndex + 1) % appIds.length)
        return
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (appIds.length === 0) return
        onSelectIndex((safeIndex - 1 + appIds.length) % appIds.length)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, appIds, safeIndex, onSelectIndex, onConfirm, onCancel])

  // Unmount immediately on close. AnimatePresence exit can stall when the
  // document lacks focus (common in automation) and leave an invisible
  // blocking overlay with data-os-overlay still present.
  if (!open || appIds.length === 0) return null

  return (
    <div
      key={session}
      className="os-app-switcher-root"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        data-os-overlay="true"
        className="os-app-switcher glass-dock"
        // Avoid opacity enter animation — paused Motion frames would hide the UI.
        initial={reduced ? false : { scale: 0.96, y: 6 }}
        animate={{ scale: 1, y: 0 }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: MOTION.normal / 1000, ease: EASE_OUT }
        }
      >
        <p id={labelId} className="os-app-switcher-title">
          Switch Application
        </p>
        <div
          ref={listRef}
          className="os-app-switcher-list"
          role="listbox"
          aria-labelledby={labelId}
          aria-activedescendant={
            appIds[safeIndex] ? `os-switcher-${appIds[safeIndex]}` : undefined
          }
        >
          {appIds.map((id, index) => {
            const meta = APP_BY_ID[id]
            const selected = index === safeIndex
            return (
              <button
                key={id}
                id={`os-switcher-${id}`}
                type="button"
                role="option"
                data-switcher-index={index}
                aria-selected={selected}
                className={`os-app-switcher-item${
                  selected ? ' os-app-switcher-item--selected' : ''
                }`}
                onMouseEnter={() => onSelectIndex(index)}
                onClick={() => onConfirm(id)}
              >
                <span className="os-app-switcher-icon" aria-hidden>
                  <MacDockIcon kind={meta.macIcon} size={ICON_APP.dock - 4} />
                </span>
                <span className="os-app-switcher-label">{meta.title}</span>
              </button>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
