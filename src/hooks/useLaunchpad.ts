import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { APPS } from '../os/apps'
import {
  filterLaunchpadApps,
  resolveRecentApps,
} from '../os/launchpad/apps'
import type { LaunchpadCategoryId } from '../os/launchpad/types'
import { isEditableKeyboardTarget } from '../os/keyboard'
import { useShellPanels } from '../os/ShellPanelsContext'
import type { AppId } from '../os/types'
import { useWindowManager } from '../os/WindowManagerContext'

/** Keep in sync with `LAUNCHPAD_STORAGE_KEY` / limit in os/launchpad/recent. */
const LAUNCHPAD_STORAGE_KEY = 'os-launchpad'
const LAUNCHPAD_RECENT_LIMIT = 6
const LAUNCHPAD_APP_OPEN_EVENT = 'bunsal:app-open'
const VALID_APP_IDS = new Set<AppId>(APPS.map((app) => app.id))

/**
 * Read recent ids without importing `os/launchpad/recent` into the main chunk.
 * (Rolldown shared minify was overwriting short import bindings with React locals.)
 */
function readRecentAppIds(): AppId[] {
  try {
    const raw = localStorage.getItem(LAUNCHPAD_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as { recent?: unknown }
    if (!Array.isArray(parsed.recent)) return []
    const out: AppId[] = []
    const seen = new Set<AppId>()
    for (const value of parsed.recent) {
      if (typeof value !== 'string' || !VALID_APP_IDS.has(value as AppId)) {
        continue
      }
      const id = value as AppId
      if (seen.has(id)) continue
      seen.add(id)
      out.push(id)
      if (out.length >= LAUNCHPAD_RECENT_LIMIT) break
    }
    return out
  } catch {
    return []
  }
}

function isInsideLaunchpad(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('.os-launchpad-root, [data-launchpad-overlay]'))
}

function isPrintableTypeChar(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  if (event.key.length !== 1) return false
  return !isEditableKeyboardTarget(event.target)
}

/** Prefetch recent-store module so the open listener is ready before first launch. */
const launchpadRecentModule = import('../os/launchpad/recent')

/**
 * Launchpad open state, category/search filtering, keyboard grid nav.
 * Mount once from Desktop; keep heavy UI in Launchpad.
 */
export function useLaunchpad() {
  const { openApp } = useWindowManager()
  const { closePanels } = useShellPanels()

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<LaunchpadCategoryId>('all')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [gridColumns, setGridColumns] = useState(6)
  const [recentIds, setRecentIds] = useState<AppId[]>(() =>
    typeof window === 'undefined' ? [] : readRecentAppIds(),
  )
  const [searchFocusRequest, setSearchFocusRequest] = useState(0)

  const openRef = useRef(false)
  const selectedIndexRef = useRef(0)
  const appsRef = useRef<ReturnType<typeof filterLaunchpadApps>>([])

  useEffect(() => {
    openRef.current = open
  }, [open])

  const apps = useMemo(
    () => filterLaunchpadApps(category, query),
    [category, query],
  )

  const recentApps = useMemo(
    () => resolveRecentApps(recentIds, filterLaunchpadApps('all', '')),
    [recentIds],
  )

  const safeSelectedIndex =
    apps.length === 0 ? 0 : Math.min(selectedIndex, apps.length - 1)

  useEffect(() => {
    appsRef.current = apps
  }, [apps])

  useEffect(() => {
    selectedIndexRef.current = safeSelectedIndex
  }, [safeSelectedIndex])

  const refreshRecent = useCallback(() => {
    setRecentIds(readRecentAppIds())
  }, [])

  // Persist opens signaled by WindowManager (dynamic import keeps recent out of
  // the main-chunk static graph).
  useEffect(() => {
    let alive = true
    let unbind = () => {}
    void launchpadRecentModule.then((mod) => {
      if (!alive) return
      unbind = mod.bindLaunchpadRecentListener()
    })
    return () => {
      alive = false
      unbind()
    }
  }, [])

  useEffect(() => {
    const onOpen = () => refreshRecent()
    window.addEventListener(LAUNCHPAD_APP_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(LAUNCHPAD_APP_OPEN_EVENT, onOpen)
  }, [refreshRecent])

  const closeLaunchpad = useCallback(() => {
    setOpen(false)
    setQuery('')
    setCategory('all')
    setSelectedIndex(0)
  }, [])

  const openLaunchpad = useCallback(() => {
    closePanels()
    refreshRecent()
    setOpen(true)
    setSelectedIndex(0)
    setSearchFocusRequest((n) => n + 1)
  }, [closePanels, refreshRecent])

  const toggleLaunchpad = useCallback(() => {
    setOpen((prev) => {
      if (prev) {
        setQuery('')
        setCategory('all')
        setSelectedIndex(0)
        return false
      }
      closePanels()
      setRecentIds(readRecentAppIds())
      setSearchFocusRequest((n) => n + 1)
      return true
    })
  }, [closePanels])

  const launchApp = useCallback(
    (id: AppId) => {
      openApp(id)
      // Ensure persistence even if the async listener is not bound yet.
      void launchpadRecentModule.then((mod) => {
        mod.recordRecentApp(id)
        refreshRecent()
      })
      closeLaunchpad()
    },
    [closeLaunchpad, openApp, refreshRecent],
  )

  const moveSelection = useCallback((delta: number) => {
    const list = appsRef.current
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
      const list = appsRef.current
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
        if (next >= list.length) {
          next = list.length - 1
        }
        return next
      })
    },
    [],
  )

  const confirmSelection = useCallback(() => {
    const list = appsRef.current
    if (list.length === 0) return
    const index = Math.min(
      Math.max(selectedIndexRef.current, 0),
      list.length - 1,
    )
    const app = list[index]
    if (!app) return
    launchApp(app.id)
  }, [launchApp])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!openRef.current) {
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeLaunchpad()
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(1, 0, gridColumns)
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(-1, 0, gridColumns)
        return
      }
      if (event.key === 'ArrowRight') {
        if (
          isEditableKeyboardTarget(event.target) &&
          isInsideLaunchpad(event.target)
        ) {
          return
        }
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(0, 1, gridColumns)
        return
      }
      if (event.key === 'ArrowLeft') {
        if (
          isEditableKeyboardTarget(event.target) &&
          isInsideLaunchpad(event.target)
        ) {
          return
        }
        event.preventDefault()
        event.stopPropagation()
        moveSelection2d(0, -1, gridColumns)
        return
      }
      if (event.key === 'Enter') {
        if (
          isEditableKeyboardTarget(event.target) &&
          appsRef.current.length === 0
        ) {
          return
        }
        event.preventDefault()
        event.stopPropagation()
        confirmSelection()
        return
      }

      if (isPrintableTypeChar(event)) {
        event.preventDefault()
        setSearchFocusRequest((n) => n + 1)
        setQuery((prev) => prev + event.key)
        setSelectedIndex(0)
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [closeLaunchpad, confirmSelection, gridColumns, moveSelection2d])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const setQueryAndReset = useCallback((value: string) => {
    setQuery(value)
    setSelectedIndex(0)
  }, [])

  const setCategoryAndReset = useCallback((value: LaunchpadCategoryId) => {
    setCategory(value)
    setSelectedIndex(0)
  }, [])

  return {
    open,
    query,
    setQuery: setQueryAndReset,
    category,
    setCategory: setCategoryAndReset,
    selectedIndex: safeSelectedIndex,
    setSelectedIndex,
    apps,
    recentApps,
    gridColumns,
    setGridColumns,
    searchFocusRequest,
    openLaunchpad,
    closeLaunchpad,
    toggleLaunchpad,
    launchApp,
    confirmSelection,
    moveSelection,
    refreshRecent,
  }
}

export type LaunchpadController = ReturnType<typeof useLaunchpad>
