import { useCallback, useEffect, useRef, useState } from 'react'
import {
  hasPrimaryModifier,
  isDesktopShortcutViewport,
  isEditableKeyboardTarget,
} from '../os/keyboard'
import type { AppId } from '../os/types'
import { useOsSettings } from '../os/OsSettingsContext'
import { useWindowManager } from '../os/WindowManagerContext'

type SwitcherState = {
  open: boolean
  selectedIndex: number
  appIds: AppId[]
  /** Bumps on each open so AnimatePresence remounts cleanly. */
  session: number
}

const SWITCHER_CLOSED: SwitcherState = {
  open: false,
  selectedIndex: 0,
  appIds: [],
  session: 0,
}

function isVisibleOverlay(node: Element) {
  const style = getComputedStyle(node)
  if (style.display === 'none' || style.visibility === 'hidden') return false
  if (style.pointerEvents === 'none') return false
  if (style.opacity === '0') return false
  return true
}

function overlayBlocksShortcuts() {
  const nodes = document.querySelectorAll(
    '[data-os-overlay="true"], .surface-popover:not([hidden])',
  )
  return Array.from(nodes).some(isVisibleOverlay)
}

function closeSwitcherState(prevSession: number): SwitcherState {
  return { ...SWITCHER_CLOSED, session: prevSession }
}

/** Keep selection on a live app id when the open set changes mid-session. */
function reconcileSwitcherApps(
  prev: SwitcherState,
  ids: AppId[],
): SwitcherState {
  if (ids.length === 0) return closeSwitcherState(prev.session)

  const selectedId = prev.appIds[prev.selectedIndex]
  const keptIndex = selectedId ? ids.indexOf(selectedId) : -1
  const selectedIndex =
    keptIndex >= 0
      ? keptIndex
      : Math.min(Math.max(prev.selectedIndex, 0), ids.length - 1)

  return { ...prev, appIds: ids, selectedIndex }
}

function openSwitcherSession(
  ids: AppId[],
  shiftKey: boolean,
  prevSession: number,
): SwitcherState {
  const start = ids.length > 1 ? 1 : 0
  return {
    open: true,
    appIds: ids,
    session: prevSession + 1,
    selectedIndex: shiftKey
      ? (start - 1 + ids.length) % ids.length
      : start,
  }
}

/**
 * Central desktop shortcut listener. Owns Alt+Tab switcher session state.
 * Desktop viewport only — tablet/mobile keep touch-first navigation.
 *
 * Alt+Tab is the primary chord; Ctrl+Alt+Tab is the in-app fallback when the
 * host OS/browser steals plain Alt+Tab. Dock remains the UI path to switch apps.
 */
export function useOsKeyboardShortcuts() {
  const {
    openAppIds,
    frontmostAppId,
    openApp,
    closeApp,
    minimizeApp,
    toggleMaximize,
    toggleShowDesktop,
    restoreMinimizedApps,
    switchDesktopByDelta,
    createDesktop,
    canCreateDesktop,
  } = useWindowManager()
  const { setSettingsSection } = useOsSettings()
  const [switcher, setSwitcher] = useState<SwitcherState>(SWITCHER_CLOSED)
  const switcherOpenRef = useRef(false)
  const openAppIdsRef = useRef(openAppIds)
  const openAppRef = useRef(openApp)
  const frontmostAppIdRef = useRef(frontmostAppId)
  const switchDesktopByDeltaRef = useRef(switchDesktopByDelta)
  const createDesktopRef = useRef(createDesktop)
  const canCreateDesktopRef = useRef(canCreateDesktop)

  useEffect(() => {
    openAppIdsRef.current = openAppIds
  }, [openAppIds])

  useEffect(() => {
    openAppRef.current = openApp
  }, [openApp])

  useEffect(() => {
    frontmostAppIdRef.current = frontmostAppId
  }, [frontmostAppId])

  useEffect(() => {
    switchDesktopByDeltaRef.current = switchDesktopByDelta
  }, [switchDesktopByDelta])

  useEffect(() => {
    createDesktopRef.current = createDesktop
  }, [createDesktop])

  useEffect(() => {
    canCreateDesktopRef.current = canCreateDesktop
  }, [canCreateDesktop])

  // If every app closes while the switcher is up, drop the session immediately.
  if (switcher.open && openAppIds.length === 0) {
    setSwitcher(closeSwitcherState(switcher.session))
  }

  const switcherView =
    switcher.open && openAppIds.length > 0
      ? reconcileSwitcherApps(switcher, openAppIds)
      : switcher.open && openAppIds.length === 0
        ? closeSwitcherState(switcher.session)
        : switcher

  useEffect(() => {
    switcherOpenRef.current = switcherView.open
  }, [switcherView.open])

  const closeSwitcher = useCallback(() => {
    setSwitcher((prev) => closeSwitcherState(prev.session))
  }, [])

  const confirmSwitcher = useCallback(
    (id: AppId) => {
      if (openAppIdsRef.current.includes(id)) {
        openApp(id)
      }
      closeSwitcher()
    },
    [closeSwitcher, openApp],
  )

  const selectSwitcherIndex = useCallback((index: number) => {
    setSwitcher((prev) => {
      if (!prev.open) return prev
      const live = reconcileSwitcherApps(prev, openAppIdsRef.current)
      if (!live.open || live.appIds.length === 0) {
        return closeSwitcherState(prev.session)
      }
      const next =
        ((index % live.appIds.length) + live.appIds.length) % live.appIds.length
      return { ...live, selectedIndex: next }
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const desktop = isDesktopShortcutViewport()
      const editable = isEditableKeyboardTarget(event.target)
      const overlayOpen = overlayBlocksShortcuts()

      // Alt+Tab (primary) or Ctrl+Alt+Tab (fallback when OS steals Alt+Tab).
      // Plain Ctrl+Tab / Meta+Tab are left to the browser.
      if (
        desktop &&
        event.key === 'Tab' &&
        event.altKey &&
        !event.metaKey
      ) {
        const ids = openAppIdsRef.current
        if (ids.length === 0) return
        event.preventDefault()
        event.stopPropagation()

        setSwitcher((prev) => {
          if (!prev.open) {
            return openSwitcherSession(ids, event.shiftKey, prev.session)
          }
          const reconciled = reconcileSwitcherApps(prev, ids)
          if (!reconciled.open || reconciled.appIds.length === 0) {
            return closeSwitcherState(prev.session)
          }
          const delta = event.shiftKey ? -1 : 1
          const next =
            (reconciled.selectedIndex + delta + reconciled.appIds.length) %
            reconciled.appIds.length
          return { ...reconciled, selectedIndex: next }
        })
        return
      }

      // Virtual desktop chords — all viewports; skip editable fields.
      // Ctrl+Alt+←/→ (not Cmd) to reduce macOS Spaces collisions.
      if (
        !editable &&
        event.ctrlKey &&
        event.altKey &&
        !event.metaKey &&
        !event.repeat
      ) {
        const isArrowRight =
          event.key === 'ArrowRight' || event.code === 'ArrowRight'
        const isArrowLeft =
          event.key === 'ArrowLeft' || event.code === 'ArrowLeft'
        if (!event.shiftKey && (isArrowRight || isArrowLeft)) {
          event.preventDefault()
          event.stopPropagation()
          switchDesktopByDeltaRef.current(isArrowRight ? 1 : -1)
          return
        }
        if (
          event.shiftKey &&
          (event.key === 'n' || event.key === 'N') &&
          canCreateDesktopRef.current
        ) {
          event.preventDefault()
          event.stopPropagation()
          createDesktopRef.current()
          return
        }
      }

      if (!desktop) return
      if (editable) return

      // Escape: dismissibles only — never close application windows here.
      if (event.key === 'Escape') {
        if (switcherOpenRef.current) {
          event.preventDefault()
          closeSwitcher()
        }
        return
      }

      if (overlayOpen || switcherOpenRef.current) return

      const primary = hasPrimaryModifier(event)
      if (!primary) return

      const activeId = frontmostAppIdRef.current

      // Ctrl/Cmd + Alt + D → Show Desktop
      if (
        event.altKey &&
        !event.shiftKey &&
        (event.key === 'd' || event.key === 'D')
      ) {
        event.preventDefault()
        toggleShowDesktop()
        return
      }

      // Ctrl/Cmd + Shift + M → restore minimized
      if (event.shiftKey && (event.key === 'm' || event.key === 'M')) {
        event.preventDefault()
        restoreMinimizedApps()
        return
      }

      // Ctrl/Cmd + Shift + F → maximize / restore
      if (event.shiftKey && (event.key === 'f' || event.key === 'F')) {
        if (!activeId) return
        event.preventDefault()
        toggleMaximize(activeId)
        return
      }

      // Ctrl/Cmd + M → minimize
      if (!event.shiftKey && !event.altKey && (event.key === 'm' || event.key === 'M')) {
        if (!activeId) return
        event.preventDefault()
        minimizeApp(activeId)
        return
      }

      // Ctrl/Cmd + W → close active window
      if (!event.shiftKey && !event.altKey && (event.key === 'w' || event.key === 'W')) {
        if (!activeId) return
        event.preventDefault()
        closeApp(activeId)
        return
      }

      // Ctrl/Cmd + , → System Settings
      if (!event.shiftKey && !event.altKey && event.key === ',') {
        event.preventDefault()
        setSettingsSection('appearance')
        openAppRef.current('appearance')
      }
    }

    const confirmFromHold = () => {
      setSwitcher((prev) => {
        if (!prev.open) return prev
        const live = reconcileSwitcherApps(prev, openAppIdsRef.current)
        const id = live.appIds[live.selectedIndex]
        if (id && openAppIdsRef.current.includes(id)) {
          queueMicrotask(() => openAppRef.current(id))
        }
        return closeSwitcherState(prev.session)
      })
    }

    const onKeyUp = (event: KeyboardEvent) => {
      // Confirm when the Alt hold ends (works for Alt+Tab and Ctrl+Alt+Tab).
      if (
        event.key === 'Alt' ||
        event.code === 'AltLeft' ||
        event.code === 'AltRight'
      ) {
        confirmFromHold()
      }
    }

    const onBlur = () => {
      // OS/browser may steal focus on Alt+Tab — cancel without activating.
      setSwitcher((prev) =>
        prev.open ? closeSwitcherState(prev.session) : prev,
      )
    }

    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [
    closeApp,
    closeSwitcher,
    minimizeApp,
    restoreMinimizedApps,
    setSettingsSection,
    toggleMaximize,
    toggleShowDesktop,
  ])

  return {
    switcher: switcherView,
    closeSwitcher,
    confirmSwitcher,
    selectSwitcherIndex,
  }
}
