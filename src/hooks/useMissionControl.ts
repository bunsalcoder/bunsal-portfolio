import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  hasPrimaryModifier,
  isDesktopShortcutViewport,
  isEditableKeyboardTarget,
} from '../os/keyboard'
import { MISSION_CONTROL_OPEN_EVENT } from '../os/missionControl'
import { useShellPanels } from '../os/ShellPanelsContext'
import type { AppId } from '../os/types'
import { useWindowManager } from '../os/WindowManagerContext'

export { MISSION_CONTROL_OPEN_EVENT }

export type MissionControlWindowEntry = {
  id: AppId
  minimized: boolean
  maximized: boolean
  zIndex: number
  aspectRatio: number
  isActive: boolean
  desktopId: string
  desktopName: string
  desktopIndex: number
}

function isMissionControlToggle(event: KeyboardEvent) {
  // Ctrl/Cmd + Shift + ArrowUp — Ctrl+Shift+M is already restore-minimized.
  if (
    (event.key === 'ArrowUp' || event.code === 'ArrowUp') &&
    event.shiftKey &&
    !event.altKey &&
    hasPrimaryModifier(event)
  ) {
    return true
  }
  return false
}

function isInsideMissionControl(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest('.os-mission-control-root, [data-mission-control-overlay]'),
  )
}

type UseMissionControlOptions = {
  /**
   * Close peer full-screen overlays (Spotlight, Launchpad, Switcher) before
   * Mission Control opens. Kept in a ref so keyboard / event opens stay exclusive.
   */
  onBeforeOpen?: () => void
}

/**
 * Mission Control open state, window lists, and keyboard activation.
 * Reads existing Window Manager state — does not duplicate lifecycle.
 */
export function useMissionControl(options: UseMissionControlOptions = {}) {
  const {
    windows,
    openAppIds,
    frontmostAppId,
    openApp,
    closeApp,
    minimizeApp,
    toggleMaximize,
    isActive,
    desktops,
    activeDesktopId,
    switchDesktop,
    createDesktop,
    renameDesktop,
    removeDesktop,
    moveWindowToDesktop,
    canCreateDesktop,
    canRemoveDesktop,
  } = useWindowManager()
  const { closePanels } = useShellPanels()
  const onBeforeOpenRef = useRef(options.onBeforeOpen)

  useEffect(() => {
    onBeforeOpenRef.current = options.onBeforeOpen
  }, [options.onBeforeOpen])

  const [open, setOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [gridColumns, setGridColumns] = useState(3)
  const [session, setSession] = useState(0)

  const openRef = useRef(false)
  const selectedIndexRef = useRef(0)
  const entriesRef = useRef<MissionControlWindowEntry[]>([])

  useEffect(() => {
    openRef.current = open
  }, [open])

  const entries = useMemo<MissionControlWindowEntry[]>(() => {
    return openAppIds.map((id) => {
      const win = windows[id]
      const width = Math.max(1, win.rect.width)
      const height = Math.max(1, win.rect.height)
      const desktopIndex = Math.max(
        0,
        desktops.findIndex((desk) => desk.id === win.desktopId),
      )
      const desktopName =
        desktops[desktopIndex]?.name ?? `Desktop ${desktopIndex + 1}`
      return {
        id,
        minimized: win.minimized,
        maximized: win.maximized,
        zIndex: win.zIndex,
        aspectRatio: width / height,
        isActive: isActive(id),
        desktopId: win.desktopId,
        desktopName,
        desktopIndex,
      }
    })
  }, [desktops, isActive, openAppIds, windows])

  const visibleEntries = useMemo(
    () => entries.filter((entry) => !entry.minimized),
    [entries],
  )
  const minimizedEntries = useMemo(
    () => entries.filter((entry) => entry.minimized),
    [entries],
  )

  /** Flat list for keyboard navigation: visible first, then minimized. */
  const navEntries = useMemo(
    () => [...visibleEntries, ...minimizedEntries],
    [minimizedEntries, visibleEntries],
  )

  const safeSelectedIndex =
    navEntries.length === 0
      ? 0
      : Math.min(selectedIndex, navEntries.length - 1)

  useEffect(() => {
    entriesRef.current = navEntries
  }, [navEntries])

  useEffect(() => {
    selectedIndexRef.current = safeSelectedIndex
  }, [safeSelectedIndex])

  // Keep selection on a live window when the open set changes mid-session.
  useEffect(() => {
    if (!open) return
    if (navEntries.length === 0) {
      setSelectedIndex(0)
      return
    }
    setSelectedIndex((prev) => {
      const currentId =
        prev >= 0 && prev < navEntries.length ? navEntries[prev]?.id : null
      if (currentId) {
        const kept = navEntries.findIndex((entry) => entry.id === currentId)
        if (kept >= 0) return kept
      }
      // Prefer frontmost visible, else first entry.
      if (frontmostAppId) {
        const front = navEntries.findIndex(
          (entry) => entry.id === frontmostAppId,
        )
        if (front >= 0) return front
      }
      return Math.min(prev, navEntries.length - 1)
    })
  }, [frontmostAppId, navEntries, open])

  const closeMissionControl = useCallback(() => {
    setOpen(false)
    setSelectedIndex(0)
  }, [])

  const openMissionControl = useCallback(() => {
    onBeforeOpenRef.current?.()
    closePanels()
    setOpen(true)
    setSession((n) => n + 1)
    // Prefer frontmost visible window as the initial selection.
    const list = entriesRef.current
    if (list.length === 0) {
      setSelectedIndex(0)
      return
    }
    if (frontmostAppId) {
      const front = list.findIndex((entry) => entry.id === frontmostAppId)
      setSelectedIndex(front >= 0 ? front : 0)
      return
    }
    setSelectedIndex(0)
  }, [closePanels, frontmostAppId])

  const toggleMissionControl = useCallback(() => {
    if (openRef.current) {
      closeMissionControl()
      return
    }
    openMissionControl()
  }, [closeMissionControl, openMissionControl])

  const focusWindow = useCallback(
    (id: AppId) => {
      // openApp restores minimized windows and brings to front.
      openApp(id)
      closeMissionControl()
    },
    [closeMissionControl, openApp],
  )

  const minimizeWindow = useCallback(
    (id: AppId) => {
      minimizeApp(id)
    },
    [minimizeApp],
  )

  const maximizeWindow = useCallback(
    (id: AppId) => {
      toggleMaximize(id)
    },
    [toggleMaximize],
  )

  const closeWindow = useCallback(
    (id: AppId) => {
      closeApp(id)
    },
    [closeApp],
  )

  const setSelectedIndexSafe = useCallback((index: number) => {
    const list = entriesRef.current
    if (list.length === 0) {
      setSelectedIndex(0)
      return
    }
    const next =
      ((index % list.length) + list.length) % list.length
    setSelectedIndex(next)
  }, [])

  const moveSelection = useCallback((delta: number) => {
    const list = entriesRef.current
    if (list.length === 0) {
      setSelectedIndex(0)
      return
    }
    setSelectedIndex((prev) => {
      const current = Math.min(Math.max(prev, 0), list.length - 1)
      return (current + delta + list.length) % list.length
    })
  }, [])

  const moveSelection2d = useCallback(
    (rowDelta: number, colDelta: number, columns: number) => {
      const list = entriesRef.current
      if (list.length === 0) {
        setSelectedIndex(0)
        return
      }
      const cols = Math.max(1, columns)
      setSelectedIndex((prev) => {
        const current = Math.min(Math.max(prev, 0), list.length - 1)
        const row = Math.floor(current / cols)
        const col = current % cols
        const maxRow = Math.floor((list.length - 1) / cols)

        let nextRow = row + rowDelta
        let nextCol = col + colDelta

        if (colDelta !== 0) {
          if (nextCol < 0) {
            nextRow -= 1
            nextCol = cols - 1
          } else if (nextCol >= cols) {
            nextRow += 1
            nextCol = 0
          }
        }

        if (nextRow < 0) nextRow = maxRow
        if (nextRow > maxRow) nextRow = 0

        let next = nextRow * cols + nextCol
        if (next >= list.length) next = list.length - 1
        return next
      })
    },
    [],
  )

  const confirmSelection = useCallback(() => {
    const list = entriesRef.current
    if (list.length === 0) return
    const index = Math.min(
      Math.max(selectedIndexRef.current, 0),
      list.length - 1,
    )
    const entry = list[index]
    if (!entry) return
    focusWindow(entry.id)
  }, [focusWindow])

  // External open requests (Spotlight action).
  useEffect(() => {
    const onOpen = () => {
      openMissionControl()
    }
    window.addEventListener(MISSION_CONTROL_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(MISSION_CONTROL_OPEN_EVENT, onOpen)
  }, [openMissionControl])

  // Global activation chord.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isMissionControlToggle(event)) return

      const editable = isEditableKeyboardTarget(event.target)
      if (
        editable &&
        !isInsideMissionControl(event.target)
      ) {
        return
      }

      // Available on all viewports; window-management chords stay desktop-only.
      event.preventDefault()
      event.stopPropagation()
      toggleMissionControl()
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [toggleMissionControl])

  // In-overlay keyboard navigation (when open).
  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      // The in-panel confirm dialog owns Escape, Tab, and activation keys.
      if (document.querySelector('[data-os-mission-confirm]')) return

      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeMissionControl()
        return
      }

      if (entriesRef.current.length === 0) return

      if (event.key === 'Enter') {
        if (isEditableKeyboardTarget(event.target)) return
        event.preventDefault()
        event.stopPropagation()
        confirmSelection()
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(1, 0, gridColumns)
        return
      }
      if (event.key === 'ArrowUp') {
        // Don't steal the toggle chord while open — handled above with modifiers.
        if (event.shiftKey && hasPrimaryModifier(event)) return
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(-1, 0, gridColumns)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(0, 1, gridColumns)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(0, -1, gridColumns)
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [
    closeMissionControl,
    confirmSelection,
    gridColumns,
    moveSelection2d,
    open,
  ])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return {
    open,
    session,
    selectedIndex: safeSelectedIndex,
    setSelectedIndex: setSelectedIndexSafe,
    gridColumns,
    setGridColumns,
    entries,
    visibleEntries,
    minimizedEntries,
    navEntries,
    openMissionControl,
    closeMissionControl,
    toggleMissionControl,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    closeWindow,
    confirmSelection,
    moveSelection,
    desktops,
    activeDesktopId,
    switchDesktop,
    createDesktop,
    renameDesktop,
    removeDesktop,
    moveWindowToDesktop,
    canCreateDesktop,
    canRemoveDesktop,
    /** Exposed for tests / callers that need desktop viewport gate. */
    isDesktopViewport: isDesktopShortcutViewport(),
  }
}

export type MissionControlController = ReturnType<typeof useMissionControl>
