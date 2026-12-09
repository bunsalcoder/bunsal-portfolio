import {
  faBorderAll,
  faDesktop,
  faEye,
  faEyeSlash,
  faGear,
  faImage,
  faLayerGroup,
  faWindowRestore,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'

export type DesktopContextMenuState = {
  x: number
  y: number
} | null

export type DesktopContextMenuAction = {
  id: string
  label: string
  icon: typeof faGear
  disabled?: boolean
  onSelect: () => void
}

type DesktopContextMenuProps = {
  state: DesktopContextMenuState
  onClose: () => void
  actions: DesktopContextMenuAction[]
}

export const DESKTOP_CONTEXT_ICONS = {
  settings: faGear,
  wallpaper: faImage,
  iconsOn: faEye,
  iconsOff: faEyeSlash,
  widgets: faLayerGroup,
  showDesktop: faDesktop,
  restore: faWindowRestore,
  missionControl: faBorderAll,
} as const

const MENU_PAD = 8

function clampMenuPosition(
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const maxX = Math.max(MENU_PAD, window.innerWidth - width - MENU_PAD)
  const maxY = Math.max(MENU_PAD, window.innerHeight - height - MENU_PAD)
  return {
    left: Math.min(Math.max(MENU_PAD, x), maxX),
    top: Math.min(Math.max(MENU_PAD, y), maxY),
  }
}

export default function DesktopContextMenu({
  state,
  onClose,
  actions,
}: DesktopContextMenuProps) {
  const labelId = useId()
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ left: 0, top: 0 })
  const [activeIndex, setActiveIndex] = useState(0)
  const enabledActions = actions.filter((action) => !action.disabled)

  useLayoutEffect(() => {
    if (!state || !menuRef.current) return
    const rect = menuRef.current.getBoundingClientRect()
    setPos(clampMenuPosition(state.x, state.y, rect.width, rect.height))
    setActiveIndex(0)
    menuRef.current.focus()
  }, [state])

  useEffect(() => {
    if (!state) return
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onClose()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('mousedown', onPointer, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', onClose)
    window.addEventListener('scroll', onClose, true)
    return () => {
      window.removeEventListener('mousedown', onPointer, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('scroll', onClose, true)
    }
  }, [state, onClose])

  const runAction = useCallback(
    (action: DesktopContextMenuAction) => {
      if (action.disabled) return
      action.onSelect()
      onClose()
    },
    [onClose],
  )

  const onMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (enabledActions.length === 0) return
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex((index) => (index + 1) % enabledActions.length)
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex(
          (index) => (index - 1 + enabledActions.length) % enabledActions.length,
        )
        return
      }
      if (event.key === 'Home') {
        event.preventDefault()
        setActiveIndex(0)
        return
      }
      if (event.key === 'End') {
        event.preventDefault()
        setActiveIndex(enabledActions.length - 1)
        return
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        const action = enabledActions[activeIndex]
        if (action) runAction(action)
      }
    },
    [activeIndex, enabledActions, runAction],
  )

  if (!state) return null

  return (
    <div
      ref={menuRef}
      id="os-desktop-context-menu"
      role="menu"
      tabIndex={-1}
      aria-labelledby={labelId}
      data-os-overlay="true"
      className="os-context-menu surface-menu"
      style={{ left: pos.left, top: pos.top }}
      onKeyDown={onMenuKeyDown}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span id={labelId} className="sr-only">
        Desktop actions
      </span>
      {actions.map((action) => {
        const enabledIndex = enabledActions.findIndex(
          (item) => item.id === action.id,
        )
        const active = enabledIndex === activeIndex && !action.disabled
        return (
          <button
            key={action.id}
            type="button"
            role="menuitem"
            disabled={action.disabled}
            aria-disabled={action.disabled || undefined}
            className={`os-context-menu-item${
              active ? ' os-context-menu-item--active' : ''
            }`}
            onMouseEnter={() => {
              if (enabledIndex >= 0) setActiveIndex(enabledIndex)
            }}
            onClick={() => runAction(action)}
          >
            <FontAwesomeIcon
              icon={action.icon}
              className="os-context-menu-icon"
              aria-hidden
            />
            <span>{action.label}</span>
          </button>
        )
      })}
    </div>
  )
}
