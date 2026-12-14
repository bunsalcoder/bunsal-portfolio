import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  clearSpotlightHistory,
  emptyGroupedResults,
  executeSearchItem,
  getSearchCatalog,
  groupSearchResults,
  normalizeSearchQuery,
  pushSpotlightHistory,
  rankSearchResults,
  readSpotlightStore,
  type GroupedSearchResults,
  type RankedSearchResult,
  type SpotlightHistoryEntry,
} from '../os/search'
import { isEditableKeyboardTarget } from '../os/keyboard'
import { useOsSettings } from '../os/OsSettingsContext'
import { useShellPanels } from '../os/ShellPanelsContext'
import { useWindowManager } from '../os/WindowManagerContext'

function isSpotlightToggle(event: KeyboardEvent) {
  // Ctrl+K (primary). Meta+K also accepted on Apple when Ctrl is unavailable.
  if (
    (event.key === 'k' || event.key === 'K') &&
    !event.altKey &&
    !event.shiftKey &&
    (event.ctrlKey || event.metaKey)
  ) {
    return true
  }

  // Super/Meta + Space where the browser delivers it (often stolen by OS).
  if (
    event.code === 'Space' &&
    event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.shiftKey
  ) {
    return true
  }

  return false
}

function isInsideSpotlight(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('.os-spotlight-root, [data-spotlight-overlay]'))
}

function isInsideLaunchpad(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('.os-launchpad-root, [data-launchpad-overlay]'))
}

/**
 * Spotlight open state, query ranking, history, and global activation chords.
 * Mount once from Desktop; keep heavy UI in SpotlightSearch.
 */
export function useSpotlightSearch() {
  const { openApp, toggleShowDesktop } = useWindowManager()
  const { setSettingsSection, setThemePreference } = useOsSettings()
  const {
    openWidgetCenter,
    openNotificationCenter,
    openControlCenter,
    closePanels,
  } = useShellPanels()

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [recent, setRecent] = useState<SpotlightHistoryEntry[]>(() =>
    typeof window === 'undefined' ? [] : readSpotlightStore().recent,
  )
  const openRef = useRef(false)
  const queryRef = useRef(query)
  const selectedIndexRef = useRef(selectedIndex)
  const resultsRef = useRef<RankedSearchResult[]>([])

  useEffect(() => {
    openRef.current = open
  }, [open])

  useEffect(() => {
    queryRef.current = query
  }, [query])

  const catalog = useMemo(() => getSearchCatalog(), [])

  const grouped: GroupedSearchResults = useMemo(() => {
    const normalized = normalizeSearchQuery(query)
    if (!normalized) return emptyGroupedResults()
    return groupSearchResults(rankSearchResults(catalog, normalized))
  }, [catalog, query])

  const flatResults = grouped.flat
  const safeSelectedIndex =
    flatResults.length === 0
      ? 0
      : Math.min(selectedIndex, flatResults.length - 1)

  useEffect(() => {
    resultsRef.current = flatResults
  }, [flatResults])

  useEffect(() => {
    selectedIndexRef.current = safeSelectedIndex
  }, [safeSelectedIndex])

  const closeSpotlight = useCallback(() => {
    setOpen(false)
    setQuery('')
    setSelectedIndex(0)
  }, [])

  const openSpotlight = useCallback(() => {
    closePanels()
    setOpen(true)
    setSelectedIndex(0)
  }, [closePanels])

  const toggleSpotlight = useCallback(() => {
    setOpen((prev) => {
      if (prev) {
        setQuery('')
        setSelectedIndex(0)
        return false
      }
      closePanels()
      return true
    })
  }, [closePanels])

  const executeDeps = useMemo(
    () => ({
      openApp,
      setSettingsSection,
      setThemePreference,
      toggleShowDesktop,
      openWidgetCenter,
      openNotificationCenter,
      openControlCenter,
    }),
    [
      openApp,
      openControlCenter,
      openNotificationCenter,
      openWidgetCenter,
      setSettingsSection,
      setThemePreference,
      toggleShowDesktop,
    ],
  )

  const selectResult = useCallback(
    (item: RankedSearchResult, sourceQuery = queryRef.current) => {
      const normalized = normalizeSearchQuery(sourceQuery)
      if (normalized) {
        const next = pushSpotlightHistory(normalized, {
          id: item.id,
          title: item.title,
          category: item.category,
        })
        setRecent(next.recent)
      }
      executeSearchItem(item, executeDeps)
      closeSpotlight()
    },
    [closeSpotlight, executeDeps],
  )

  const clearRecent = useCallback(() => {
    clearSpotlightHistory()
    setRecent([])
  }, [])

  const moveSelection = useCallback((delta: number) => {
    const list = resultsRef.current
    if (list.length === 0) {
      setSelectedIndex(0)
      return
    }
    setSelectedIndex((prev) => {
      const current = Math.min(Math.max(prev, 0), list.length - 1)
      return (current + delta + list.length) % list.length
    })
  }, [])

  const confirmSelection = useCallback(() => {
    const list = resultsRef.current
    if (list.length === 0) return
    const index = Math.min(
      Math.max(selectedIndexRef.current, 0),
      list.length - 1,
    )
    const item = list[index]
    if (!item) return
    selectResult(item)
  }, [selectResult])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat && isSpotlightToggle(event)) {
        event.preventDefault()
        return
      }

      if (isSpotlightToggle(event)) {
        const editable = isEditableKeyboardTarget(event.target)
        if (openRef.current) {
          event.preventDefault()
          event.stopPropagation()
          closeSpotlight()
          return
        }
        // Allow Ctrl+K from Launchpad search (shell overlay), but not from
        // application form fields.
        if (
          editable &&
          !isInsideSpotlight(event.target) &&
          !isInsideLaunchpad(event.target)
        ) {
          return
        }
        event.preventDefault()
        event.stopPropagation()
        openSpotlight()
        return
      }

      if (!openRef.current) return

      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeSpotlight()
        return
      }

      // Arrow / Enter handled here when focus is not exclusively owned by the
      // overlay input handlers — the overlay also listens; stop when we handle.
      const target = event.target
      const fieldFocused =
        target instanceof Element &&
        Boolean(target.closest('.os-spotlight-input'))

      if (event.key === 'ArrowDown') {
        if (!fieldFocused || resultsRef.current.length === 0) return
        event.preventDefault()
        moveSelection(1)
        return
      }
      if (event.key === 'ArrowUp') {
        if (!fieldFocused || resultsRef.current.length === 0) return
        event.preventDefault()
        moveSelection(-1)
        return
      }
      if (event.key === 'Enter') {
        // Buttons (results, Clear, Open) activate themselves. Enter in the
        // field confirms the arrow-key selection.
        if (!fieldFocused || resultsRef.current.length === 0) return
        event.preventDefault()
        confirmSelection()
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [closeSpotlight, confirmSelection, moveSelection, openSpotlight])

  // Prevent background scroll while Spotlight is open (esp. mobile).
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
    query,
    setQuery,
    selectedIndex: safeSelectedIndex,
    setSelectedIndex,
    grouped,
    flatResults,
    recent,
    openSpotlight,
    closeSpotlight,
    toggleSpotlight,
    selectResult,
    clearRecent,
    moveSelection,
    confirmSelection,
  }
}

export type SpotlightSearchController = ReturnType<typeof useSpotlightSearch>
