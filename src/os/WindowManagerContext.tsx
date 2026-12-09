import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { APP_BY_ID, APPS } from './apps'
import type { AppId, WindowState } from './types'
import {
  clampWindowRect,
  createDefaultRect,
  createMaximizedRect,
  type WindowRect,
} from './windowGeometry'

/** Application windows stack above desktop icons/widgets (z ≈ 20). */
export const WINDOW_Z_BASE = 100

/** Optional one-shot launch args — currently Projects deep-link only. */
export type OpenAppOptions = {
  projectId?: string
}

/**
 * One-shot Projects selection request. `requestId` ensures consecutive
 * navigations to the same project still notify listeners.
 */
export type ProjectsDeepLinkRequest = {
  projectId: string
  requestId: number
}

/**
 * Window-manager runtime state is intentionally session-only.
 * Position, size, open/minimized/maximized flags, z-order, and Show Desktop
 * reveal are kept in memory and rebuilt on each page load. User preferences
 * (theme, accent, wallpaper, dock, brightness) live in OsSettingsContext /
 * localStorage instead — do not mix session geometry into that store.
 */
type State = {
  windows: Record<AppId, WindowState>
  topZ: number
  /**
   * Apps minimized by Show Desktop. Non-null means desktop reveal is active
   * and a second toggle restores these windows.
   */
  desktopReveal: AppId[] | null
}

type Action =
  | { type: 'open'; id: AppId }
  | { type: 'close'; id: AppId }
  | { type: 'minimize'; id: AppId }
  | { type: 'focus'; id: AppId }
  | { type: 'toggle'; id: AppId }
  | { type: 'toggleMaximize'; id: AppId }
  | { type: 'setRect'; id: AppId; rect: WindowRect }
  | { type: 'reflow'; stage: HTMLElement | null }
  | { type: 'closeAll' }
  | { type: 'toggleShowDesktop' }
  | { type: 'restoreMinimized' }

function getStageElement() {
  if (typeof document === 'undefined') return null
  return document.getElementById('os-window-stage')
}

function initialRectFor(id: AppId, stage?: HTMLElement | null): WindowRect {
  return createDefaultRect(APP_BY_ID[id].preferredSize, stage ?? getStageElement())
}

function buildInitial(): State {
  let z = WINDOW_Z_BASE
  const stage = getStageElement()
  const windows = {} as Record<AppId, WindowState>
  for (const app of APPS) {
    const rect = initialRectFor(app.id, stage)
    windows[app.id] = {
      id: app.id,
      open: Boolean(app.defaultOpen),
      minimized: false,
      maximized: false,
      zIndex: app.defaultOpen ? ++z : WINDOW_Z_BASE,
      rect,
      restoreRect: null,
    }
  }
  return { windows, topZ: z, desktopReveal: null }
}

function bringToFront(
  state: State,
  id: AppId,
  patch: Partial<WindowState> = {},
): State {
  const nextZ = state.topZ + 1
  return {
    ...state,
    topZ: nextZ,
    desktopReveal: null,
    windows: {
      ...state.windows,
      [id]: {
        ...state.windows[id],
        ...patch,
        zIndex: nextZ,
      },
    },
  }
}

function reflowWindow(
  win: WindowState,
  stage: HTMLElement | null,
): WindowState {
  const preferred = APP_BY_ID[win.id].preferredSize
  if (win.maximized) {
    return {
      ...win,
      rect: createMaximizedRect(stage),
      restoreRect: win.restoreRect
        ? clampWindowRect(win.restoreRect, preferred, stage)
        : win.restoreRect,
    }
  }
  return {
    ...win,
    rect: clampWindowRect(win.rect, preferred, stage),
  }
}

function listOpenAppIds(windows: Record<AppId, WindowState>): AppId[] {
  return (Object.keys(windows) as AppId[]).filter((id) => windows[id].open)
}

function sortByZDesc(
  ids: AppId[],
  windows: Record<AppId, WindowState>,
): AppId[] {
  return [...ids].sort((a, b) => windows[b].zIndex - windows[a].zIndex)
}

function frontmostVisibleId(
  windows: Record<AppId, WindowState>,
): AppId | null {
  let topId: AppId | null = null
  let topZ = -1
  for (const id of Object.keys(windows) as AppId[]) {
    const win = windows[id]
    if (win.open && !win.minimized && win.zIndex > topZ) {
      topZ = win.zIndex
      topId = id
    }
  }
  return topId
}

/** After hide/close, point topZ at the next visible window so focus stays coherent. */
function topZAfterHiding(
  windows: Record<AppId, WindowState>,
  fallbackTopZ: number,
): number {
  const next = frontmostVisibleId(windows)
  return next ? windows[next].zIndex : fallbackTopZ
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'open': {
      const win = state.windows[action.id]
      const stage = getStageElement()
      const preferred = APP_BY_ID[action.id].preferredSize
      const rect =
        win.open && !win.minimized
          ? win.rect
          : clampWindowRect(
              win.rect.width > 0 ? win.rect : initialRectFor(action.id, stage),
              preferred,
              stage,
            )
      return bringToFront(state, action.id, {
        open: true,
        minimized: false,
        rect,
      })
    }
    case 'close': {
      const windows = {
        ...state.windows,
        [action.id]: {
          ...state.windows[action.id],
          open: false,
          minimized: false,
          maximized: false,
          restoreRect: null,
        },
      }
      return {
        ...state,
        desktopReveal: state.desktopReveal
          ? state.desktopReveal.filter((id) => id !== action.id)
          : null,
        windows,
        // Keep focus/z-owner aligned with the next visible window.
        topZ: topZAfterHiding(windows, state.topZ),
      }
    }
    case 'minimize': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) return state
      const windows = {
        ...state.windows,
        [action.id]: {
          ...win,
          minimized: true,
        },
      }
      return {
        ...state,
        windows,
        // Minimized windows must not keep topZ or isActive/dock toggle break.
        topZ: topZAfterHiding(windows, state.topZ),
      }
    }
    case 'focus': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) return state
      if (win.zIndex === state.topZ && !state.desktopReveal) return state
      return bringToFront(state, action.id)
    }
    case 'toggle': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) {
        const stage = getStageElement()
        const preferred = APP_BY_ID[action.id].preferredSize
        return bringToFront(state, action.id, {
          open: true,
          minimized: false,
          rect: clampWindowRect(win.rect, preferred, stage),
        })
      }
      // Compare against the visible frontmost window, not a stale topZ that may
      // still point at a previously minimized/closed window.
      if (frontmostVisibleId(state.windows) === action.id) {
        const windows = {
          ...state.windows,
          [action.id]: { ...win, minimized: true },
        }
        return {
          ...state,
          windows,
          topZ: topZAfterHiding(windows, state.topZ),
        }
      }
      return bringToFront(state, action.id)
    }
    case 'toggleMaximize': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) return state
      const stage = getStageElement()
      const preferred = APP_BY_ID[action.id].preferredSize
      const nextZ = win.zIndex === state.topZ ? state.topZ : state.topZ + 1

      if (win.maximized) {
        const restored = clampWindowRect(
          win.restoreRect ?? initialRectFor(action.id, stage),
          preferred,
          stage,
        )
        return {
          ...state,
          topZ: nextZ,
          desktopReveal: null,
          windows: {
            ...state.windows,
            [action.id]: {
              ...win,
              maximized: false,
              rect: restored,
              restoreRect: null,
              zIndex: nextZ,
            },
          },
        }
      }

      return {
        ...state,
        topZ: nextZ,
        desktopReveal: null,
        windows: {
          ...state.windows,
          [action.id]: {
            ...win,
            maximized: true,
            restoreRect: win.rect,
            rect: createMaximizedRect(stage),
            zIndex: nextZ,
          },
        },
      }
    }
    case 'setRect': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized || win.maximized) return state
      const preferred = APP_BY_ID[action.id].preferredSize
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: {
            ...win,
            rect: clampWindowRect(action.rect, preferred, getStageElement()),
          },
        },
      }
    }
    case 'reflow': {
      const windows = { ...state.windows }
      for (const id of Object.keys(windows) as AppId[]) {
        windows[id] = reflowWindow(windows[id], action.stage)
      }
      return { ...state, windows }
    }
    case 'closeAll': {
      const windows = { ...state.windows }
      for (const id of Object.keys(windows) as AppId[]) {
        windows[id] = {
          ...windows[id],
          open: false,
          minimized: false,
          maximized: false,
          restoreRect: null,
        }
      }
      return { ...state, windows, desktopReveal: null }
    }
    case 'toggleShowDesktop': {
      if (state.desktopReveal && state.desktopReveal.length > 0) {
        let topZ = state.topZ
        const windows = { ...state.windows }
        for (const id of state.desktopReveal) {
          const win = windows[id]
          if (!win?.open) continue
          topZ += 1
          windows[id] = {
            ...win,
            minimized: false,
            zIndex: topZ,
          }
        }
        return {
          ...state,
          windows,
          topZ,
          desktopReveal: null,
        }
      }

      const hidden: AppId[] = []
      const windows = { ...state.windows }
      for (const id of sortByZDesc(listOpenAppIds(windows), windows)) {
        const win = windows[id]
        if (win.open && !win.minimized) {
          hidden.push(id)
          windows[id] = { ...win, minimized: true }
        }
      }

      if (hidden.length === 0) return state
      return { ...state, windows, desktopReveal: hidden }
    }
    case 'restoreMinimized': {
      const minimized = (Object.keys(state.windows) as AppId[]).filter(
        (id) => state.windows[id].open && state.windows[id].minimized,
      )
      if (minimized.length === 0) return state

      let topZ = state.topZ
      const windows = { ...state.windows }
      for (const id of minimized) {
        topZ += 1
        windows[id] = {
          ...windows[id],
          minimized: false,
          zIndex: topZ,
        }
      }
      return {
        ...state,
        windows,
        topZ,
        desktopReveal: null,
      }
    }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

type WindowManagerValue = {
  windows: Record<AppId, WindowState>
  openApp: (id: AppId, options?: OpenAppOptions) => void
  closeApp: (id: AppId) => void
  minimizeApp: (id: AppId) => void
  focusApp: (id: AppId) => void
  toggleApp: (id: AppId) => void
  toggleMaximize: (id: AppId) => void
  setWindowRect: (id: AppId, rect: WindowRect) => void
  closeAll: () => void
  toggleShowDesktop: () => void
  restoreMinimizedApps: () => void
  isActive: (id: AppId) => boolean
  isRunning: (id: AppId) => boolean
  isShowDesktopActive: boolean
  frontmostAppId: AppId | null
  /** Open apps (including minimized), frontmost / highest z first. */
  openAppIds: AppId[]
  /**
   * Pending Skills → Projects deep link. ProjectsApp consumes and clears.
   * Null when no selection request is outstanding.
   */
  projectsDeepLink: ProjectsDeepLinkRequest | null
  clearProjectsDeepLink: () => void
}

const WindowManagerContext = createContext<WindowManagerValue | null>(null)

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitial)
  const [projectsDeepLink, setProjectsDeepLink] =
    useState<ProjectsDeepLinkRequest | null>(null)
  const projectsDeepLinkSeq = useRef(0)

  const openApp = useCallback((id: AppId, options?: OpenAppOptions) => {
    if (id === 'projects') {
      const projectId = options?.projectId
      if (typeof projectId === 'string') {
        projectsDeepLinkSeq.current += 1
        setProjectsDeepLink({
          projectId,
          requestId: projectsDeepLinkSeq.current,
        })
      } else {
        // Normal Projects opens must not apply a stale Skills deep link.
        setProjectsDeepLink(null)
      }
    }
    dispatch({ type: 'open', id })
  }, [])
  const clearProjectsDeepLink = useCallback(() => {
    setProjectsDeepLink(null)
  }, [])
  const closeApp = useCallback((id: AppId) => dispatch({ type: 'close', id }), [])
  const minimizeApp = useCallback(
    (id: AppId) => dispatch({ type: 'minimize', id }),
    [],
  )
  const focusApp = useCallback((id: AppId) => dispatch({ type: 'focus', id }), [])
  const toggleApp = useCallback(
    (id: AppId) => dispatch({ type: 'toggle', id }),
    [],
  )
  const toggleMaximize = useCallback(
    (id: AppId) => dispatch({ type: 'toggleMaximize', id }),
    [],
  )
  const setWindowRect = useCallback(
    (id: AppId, rect: WindowRect) => dispatch({ type: 'setRect', id, rect }),
    [],
  )
  const closeAll = useCallback(() => dispatch({ type: 'closeAll' }), [])
  const toggleShowDesktop = useCallback(
    () => dispatch({ type: 'toggleShowDesktop' }),
    [],
  )
  const restoreMinimizedApps = useCallback(
    () => dispatch({ type: 'restoreMinimized' }),
    [],
  )

  const isActive = useCallback(
    (id: AppId) => frontmostVisibleId(state.windows) === id,
    [state.windows],
  )

  const isRunning = useCallback(
    (id: AppId) => state.windows[id].open,
    [state.windows],
  )

  const frontmostAppId = useMemo(
    () => frontmostVisibleId(state.windows),
    [state.windows],
  )

  const openAppIds = useMemo(
    () => sortByZDesc(listOpenAppIds(state.windows), state.windows),
    [state.windows],
  )

  useEffect(() => {
    const stage = getStageElement()
    const reflow = () => dispatch({ type: 'reflow', stage: getStageElement() })

    // First paint may happen before the stage exists; reflow once mounted.
    reflow()

    const observer =
      typeof ResizeObserver !== 'undefined' && stage
        ? new ResizeObserver(() => reflow())
        : null
    if (stage && observer) observer.observe(stage)

    window.addEventListener('resize', reflow)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', reflow)
    }
  }, [])

  const value = useMemo(
    () => ({
      windows: state.windows,
      openApp,
      closeApp,
      minimizeApp,
      focusApp,
      toggleApp,
      toggleMaximize,
      setWindowRect,
      closeAll,
      toggleShowDesktop,
      restoreMinimizedApps,
      isActive,
      isRunning,
      isShowDesktopActive: Boolean(
        state.desktopReveal && state.desktopReveal.length > 0,
      ),
      frontmostAppId,
      openAppIds,
      projectsDeepLink,
      clearProjectsDeepLink,
    }),
    [
      state.windows,
      state.desktopReveal,
      openApp,
      closeApp,
      minimizeApp,
      focusApp,
      toggleApp,
      toggleMaximize,
      setWindowRect,
      closeAll,
      toggleShowDesktop,
      restoreMinimizedApps,
      isActive,
      isRunning,
      frontmostAppId,
      openAppIds,
      projectsDeepLink,
      clearProjectsDeepLink,
    ],
  )

  return (
    <WindowManagerContext.Provider value={value}>
      {children}
    </WindowManagerContext.Provider>
  )
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext)
  if (!ctx) {
    throw new Error('useWindowManager must be used within WindowManagerProvider')
  }
  return ctx
}
