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
  canCreateDesktop,
  canRemoveDesktop,
  createDesktopInStore,
  findDesktop,
  loadVirtualDesktopsStore,
  neighboringDesktopId,
  removeDesktopInStore,
  renameDesktopInStore,
  resolveAssignment,
  saveVirtualDesktopsStore,
  sortDesktops,
  withAssignment,
  type DesktopId,
  type VirtualDesktop,
  type VirtualDesktopsStore,
} from './virtualDesktops'
import {
  cascadeOpenRect,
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

export type DesktopSwitchDirection = 'left' | 'right'

/**
 * Window-manager runtime state is intentionally session-only for geometry.
 * Virtual desktop IDs, names, ordering, active desktop, and window→desktop
 * assignments persist in `os-virtual-desktops`. Theme / wallpaper / dock prefs
 * stay in OsSettingsContext — do not mix those stores.
 */
type State = {
  windows: Record<AppId, WindowState>
  topZ: number
  /**
   * Apps minimized by Show Desktop. Non-null means desktop reveal is active
   * and a second toggle restores these windows.
   */
  desktopReveal: AppId[] | null
  desktops: VirtualDesktop[]
  activeDesktopId: DesktopId
  assignments: Partial<Record<AppId, DesktopId>>
  /** Bumps on each desktop switch so the stage can replay a slide. */
  switchNonce: number
  switchDirection: DesktopSwitchDirection | null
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
  | { type: 'switchDesktop'; id: DesktopId }
  | { type: 'createDesktop'; name?: string }
  | { type: 'renameDesktop'; id: DesktopId; name: string }
  | { type: 'removeDesktop'; id: DesktopId }
  | { type: 'moveWindowToDesktop'; appId: AppId; desktopId: DesktopId }

function getStageElement() {
  if (typeof document === 'undefined') return null
  return document.getElementById('os-window-stage')
}

function initialRectFor(id: AppId, stage?: HTMLElement | null): WindowRect {
  return createDefaultRect(APP_BY_ID[id].preferredSize, stage ?? getStageElement())
}

function persistFromState(state: State) {
  const store: VirtualDesktopsStore = {
    version: 1,
    desktops: state.desktops,
    activeDesktopId: state.activeDesktopId,
    assignments: state.assignments,
  }
  saveVirtualDesktopsStore(store)
}

function directionForSwitch(
  desktops: VirtualDesktop[],
  fromId: DesktopId,
  toId: DesktopId,
): DesktopSwitchDirection {
  const ordered = sortDesktops(desktops)
  const from = ordered.findIndex((desk) => desk.id === fromId)
  const to = ordered.findIndex((desk) => desk.id === toId)
  if (from < 0 || to < 0) return 'left'
  // Content slides opposite the destination (Spaces-like).
  if (to > from) return 'left'
  if (to < from) return 'right'
  return 'left'
}

function buildInitial(): State {
  const store = loadVirtualDesktopsStore()
  let z = WINDOW_Z_BASE
  const stage = getStageElement()
  const windows = {} as Record<AppId, WindowState>
  const assignments: Partial<Record<AppId, DesktopId>> = { ...store.assignments }

  for (const app of APPS) {
    const desktopId = resolveAssignment(
      assignments,
      app.id,
      store.desktops,
      store.activeDesktopId,
    )
    assignments[app.id] = desktopId
    const rect = initialRectFor(app.id, stage)
    windows[app.id] = {
      id: app.id,
      open: Boolean(app.defaultOpen),
      minimized: false,
      maximized: false,
      zIndex: app.defaultOpen ? ++z : WINDOW_Z_BASE,
      rect,
      restoreRect: null,
      desktopId,
    }
  }

  const state: State = {
    windows,
    topZ: z,
    desktopReveal: null,
    desktops: store.desktops,
    activeDesktopId: store.activeDesktopId,
    assignments,
    switchNonce: 0,
    switchDirection: null,
  }
  persistFromState(state)
  return state
}

function bringToFront(
  state: State,
  id: AppId,
  patch: Partial<WindowState> = {},
): State {
  const nextZ = state.topZ + 1
  const nextWin: WindowState = {
    ...state.windows[id],
    ...patch,
    zIndex: nextZ,
  }
  const assignments =
    patch.desktopId && patch.desktopId !== state.assignments[id]
      ? { ...state.assignments, [id]: patch.desktopId }
      : nextWin.desktopId !== state.assignments[id]
        ? { ...state.assignments, [id]: nextWin.desktopId }
        : state.assignments

  return {
    ...state,
    topZ: nextZ,
    desktopReveal: null,
    assignments,
    windows: {
      ...state.windows,
      [id]: nextWin,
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

function isOnDesktop(win: WindowState, desktopId: DesktopId) {
  return win.desktopId === desktopId
}

/** Open windows on a desktop (minimized still count toward cascade stacking). */
function countOpenOnDesktop(
  windows: Record<AppId, WindowState>,
  desktopId: DesktopId,
): number {
  let count = 0
  for (const id of Object.keys(windows) as AppId[]) {
    const win = windows[id]
    if (win.open && isOnDesktop(win, desktopId)) count += 1
  }
  return count
}

/**
 * First launch this session keeps WINDOW_Z_BASE until brought to front.
 * Reopen / restore reuse the saved rect instead of cascading again.
 */
function resolveOpenRect(
  state: State,
  id: AppId,
  stage: HTMLElement | null,
): WindowRect {
  const win = state.windows[id]
  const preferred = APP_BY_ID[id].preferredSize
  if (win.zIndex === WINDOW_Z_BASE) {
    return cascadeOpenRect(
      preferred,
      countOpenOnDesktop(state.windows, state.activeDesktopId),
      stage,
    )
  }
  return clampWindowRect(
    win.rect.width > 0 ? win.rect : initialRectFor(id, stage),
    preferred,
    stage,
  )
}

/** Frontmost visible window on the active virtual desktop. */
function frontmostVisibleId(
  windows: Record<AppId, WindowState>,
  activeDesktopId: DesktopId,
): AppId | null {
  let topId: AppId | null = null
  let topZ = -1
  for (const id of Object.keys(windows) as AppId[]) {
    const win = windows[id]
    if (
      win.open &&
      !win.minimized &&
      isOnDesktop(win, activeDesktopId) &&
      win.zIndex > topZ
    ) {
      topZ = win.zIndex
      topId = id
    }
  }
  return topId
}

/** After hide/close, point topZ at the next visible window so focus stays coherent. */
function topZAfterHiding(
  windows: Record<AppId, WindowState>,
  activeDesktopId: DesktopId,
  fallbackTopZ: number,
): number {
  const next = frontmostVisibleId(windows, activeDesktopId)
  return next ? windows[next].zIndex : fallbackTopZ
}

function applyDesktopSwitch(state: State, nextId: DesktopId): State {
  if (state.activeDesktopId === nextId) return state
  if (!findDesktop(state.desktops, nextId)) return state
  return {
    ...state,
    activeDesktopId: nextId,
    desktopReveal: null,
    switchNonce: state.switchNonce + 1,
    switchDirection: directionForSwitch(
      state.desktops,
      state.activeDesktopId,
      nextId,
    ),
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'open': {
      const win = state.windows[action.id]
      const stage = getStageElement()

      if (win.open) {
        // Already open elsewhere: switch to its desktop and focus — no duplicate.
        let next = state
        if (win.desktopId !== state.activeDesktopId) {
          next = applyDesktopSwitch(state, win.desktopId)
        }
        return bringToFront(next, action.id, {
          open: true,
          minimized: false,
        })
      }

      return bringToFront(state, action.id, {
        open: true,
        minimized: false,
        desktopId: state.activeDesktopId,
        rect: resolveOpenRect(state, action.id, stage),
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
        topZ: topZAfterHiding(windows, state.activeDesktopId, state.topZ),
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
        topZ: topZAfterHiding(windows, state.activeDesktopId, state.topZ),
      }
    }
    case 'focus': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) return state
      if (!isOnDesktop(win, state.activeDesktopId)) {
        // Focusing a window on another desktop switches there.
        const switched = applyDesktopSwitch(state, win.desktopId)
        return bringToFront(switched, action.id)
      }
      if (win.zIndex === state.topZ && !state.desktopReveal) return state
      return bringToFront(state, action.id)
    }
    case 'toggle': {
      const win = state.windows[action.id]
      if (!win.open || win.minimized) {
        if (win.open && win.minimized) {
          // Restore minimized — stay on owning desktop.
          let next = state
          if (win.desktopId !== state.activeDesktopId) {
            next = applyDesktopSwitch(state, win.desktopId)
          }
          const stage = getStageElement()
          const preferred = APP_BY_ID[action.id].preferredSize
          return bringToFront(next, action.id, {
            open: true,
            minimized: false,
            rect: clampWindowRect(win.rect, preferred, stage),
          })
        }
        const stage = getStageElement()
        return bringToFront(state, action.id, {
          open: true,
          minimized: false,
          desktopId: state.activeDesktopId,
          rect: resolveOpenRect(state, action.id, stage),
        })
      }

      // Open on another desktop → switch + focus (do not minimize remotely).
      if (win.desktopId !== state.activeDesktopId) {
        const switched = applyDesktopSwitch(state, win.desktopId)
        return bringToFront(switched, action.id)
      }

      // Compare against the visible frontmost window, not a stale topZ that may
      // still point at a previously minimized/closed window.
      if (frontmostVisibleId(state.windows, state.activeDesktopId) === action.id) {
        const windows = {
          ...state.windows,
          [action.id]: { ...win, minimized: true },
        }
        return {
          ...state,
          windows,
          topZ: topZAfterHiding(windows, state.activeDesktopId, state.topZ),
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
          if (!isOnDesktop(win, state.activeDesktopId)) continue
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
        if (
          win.open &&
          !win.minimized &&
          isOnDesktop(win, state.activeDesktopId)
        ) {
          hidden.push(id)
          windows[id] = { ...win, minimized: true }
        }
      }

      if (hidden.length === 0) return state
      return { ...state, windows, desktopReveal: hidden }
    }
    case 'restoreMinimized': {
      const minimized = (Object.keys(state.windows) as AppId[]).filter(
        (id) =>
          state.windows[id].open &&
          state.windows[id].minimized &&
          isOnDesktop(state.windows[id], state.activeDesktopId),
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
    case 'switchDesktop': {
      return applyDesktopSwitch(state, action.id)
    }
    case 'createDesktop': {
      const nextStore = createDesktopInStore(
        {
          version: 1,
          desktops: state.desktops,
          activeDesktopId: state.activeDesktopId,
          assignments: state.assignments,
        },
        action.name,
      )
      if (!nextStore) return state
      const created = sortDesktops(nextStore.desktops).at(-1)
      if (!created) return state
      return applyDesktopSwitch(
        {
          ...state,
          desktops: nextStore.desktops,
          assignments: nextStore.assignments,
        },
        created.id,
      )
    }
    case 'renameDesktop': {
      const nextStore = renameDesktopInStore(
        {
          version: 1,
          desktops: state.desktops,
          activeDesktopId: state.activeDesktopId,
          assignments: state.assignments,
        },
        action.id,
        action.name,
      )
      return {
        ...state,
        desktops: nextStore.desktops,
      }
    }
    case 'removeDesktop': {
      const result = removeDesktopInStore(
        {
          version: 1,
          desktops: state.desktops,
          activeDesktopId: state.activeDesktopId,
          assignments: state.assignments,
        },
        action.id,
      )
      if (!result) return state

      const windows = { ...state.windows }
      for (const id of Object.keys(windows) as AppId[]) {
        if (windows[id].desktopId === action.id) {
          windows[id] = {
            ...windows[id],
            desktopId: result.destinationId,
          }
        }
      }

      const switched =
        state.activeDesktopId === action.id
          ? {
              ...state,
              desktops: result.store.desktops,
              activeDesktopId: result.store.activeDesktopId,
              assignments: result.store.assignments,
              windows,
              desktopReveal: null,
              switchNonce: state.switchNonce + 1,
              switchDirection: directionForSwitch(
                state.desktops,
                state.activeDesktopId,
                result.store.activeDesktopId,
              ),
            }
          : {
              ...state,
              desktops: result.store.desktops,
              activeDesktopId: result.store.activeDesktopId,
              assignments: result.store.assignments,
              windows,
              desktopReveal: null,
            }

      return switched
    }
    case 'moveWindowToDesktop': {
      const win = state.windows[action.appId]
      if (!win.open) return state
      if (!findDesktop(state.desktops, action.desktopId)) return state
      if (win.desktopId === action.desktopId) return state

      const windows = {
        ...state.windows,
        [action.appId]: {
          ...win,
          desktopId: action.desktopId,
        },
      }
      const assignments = withAssignment(
        {
          version: 1,
          desktops: state.desktops,
          activeDesktopId: state.activeDesktopId,
          assignments: state.assignments,
        },
        action.appId,
        action.desktopId,
      ).assignments

      // Moving the frontmost window off the active desktop updates focus.
      return {
        ...state,
        windows,
        assignments,
        topZ: topZAfterHiding(windows, state.activeDesktopId, state.topZ),
        desktopReveal: state.desktopReveal
          ? state.desktopReveal.filter((id) => id !== action.appId)
          : null,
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
  /** True when the window is open on the currently active virtual desktop. */
  isOnActiveDesktop: (id: AppId) => boolean
  isShowDesktopActive: boolean
  frontmostAppId: AppId | null
  /** Open apps (including minimized), frontmost / highest z first. */
  openAppIds: AppId[]
  /** Open apps on the active desktop only (including minimized). */
  activeDesktopOpenAppIds: AppId[]
  desktops: VirtualDesktop[]
  activeDesktopId: DesktopId
  activeDesktop: VirtualDesktop | null
  switchDesktop: (id: DesktopId) => void
  switchDesktopByDelta: (delta: number) => void
  createDesktop: (name?: string) => void
  renameDesktop: (id: DesktopId, name: string) => void
  removeDesktop: (id: DesktopId) => boolean
  moveWindowToDesktop: (appId: AppId, desktopId: DesktopId) => void
  canCreateDesktop: boolean
  canRemoveDesktop: boolean
  switchNonce: number
  switchDirection: DesktopSwitchDirection | null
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
  const persistReady = useRef(false)
  const { desktops, activeDesktopId, assignments } = state

  useEffect(() => {
    // Skip the initial hydrate write (buildInitial already persisted once).
    if (!persistReady.current) {
      persistReady.current = true
      return
    }
    saveVirtualDesktopsStore({
      version: 1,
      desktops,
      activeDesktopId,
      assignments,
    })
  }, [assignments, activeDesktopId, desktops])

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
    // Decoupled from launchpad/recent imports (avoids main-chunk minify collisions).
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('bunsal:app-open', { detail: { appId: id } }),
      )
    }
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

  const switchDesktop = useCallback((id: DesktopId) => {
    dispatch({ type: 'switchDesktop', id })
  }, [])

  const switchDesktopByDelta = useCallback(
    (delta: number) => {
      const nextId = neighboringDesktopId(
        state.desktops,
        state.activeDesktopId,
        delta,
        true,
      )
      if (!nextId) return
      dispatch({ type: 'switchDesktop', id: nextId })
    },
    [state.activeDesktopId, state.desktops],
  )

  const createDesktop = useCallback((name?: string) => {
    dispatch({ type: 'createDesktop', name })
  }, [])

  const renameDesktop = useCallback((id: DesktopId, name: string) => {
    dispatch({ type: 'renameDesktop', id, name })
  }, [])

  const removeDesktop = useCallback(
    (id: DesktopId) => {
      if (!canRemoveDesktop(state.desktops)) return false
      if (!findDesktop(state.desktops, id)) return false
      dispatch({ type: 'removeDesktop', id })
      return true
    },
    [state.desktops],
  )

  const moveWindowToDesktop = useCallback(
    (appId: AppId, desktopId: DesktopId) => {
      dispatch({ type: 'moveWindowToDesktop', appId, desktopId })
    },
    [],
  )

  const isActive = useCallback(
    (id: AppId) =>
      frontmostVisibleId(state.windows, state.activeDesktopId) === id,
    [state.activeDesktopId, state.windows],
  )

  const isRunning = useCallback(
    (id: AppId) => state.windows[id].open,
    [state.windows],
  )

  const isOnActiveDesktop = useCallback(
    (id: AppId) => state.windows[id].desktopId === state.activeDesktopId,
    [state.activeDesktopId, state.windows],
  )

  const frontmostAppId = useMemo(
    () => frontmostVisibleId(state.windows, state.activeDesktopId),
    [state.activeDesktopId, state.windows],
  )

  const openAppIds = useMemo(
    () => sortByZDesc(listOpenAppIds(state.windows), state.windows),
    [state.windows],
  )

  const activeDesktopOpenAppIds = useMemo(
    () =>
      sortByZDesc(
        listOpenAppIds(state.windows).filter(
          (id) => state.windows[id].desktopId === state.activeDesktopId,
        ),
        state.windows,
      ),
    [state.activeDesktopId, state.windows],
  )

  const activeDesktop = useMemo(
    () => findDesktop(state.desktops, state.activeDesktopId) ?? null,
    [state.activeDesktopId, state.desktops],
  )

  const orderedDesktops = useMemo(
    () => sortDesktops(state.desktops),
    [state.desktops],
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
      isOnActiveDesktop,
      isShowDesktopActive: Boolean(
        state.desktopReveal && state.desktopReveal.length > 0,
      ),
      frontmostAppId,
      openAppIds,
      activeDesktopOpenAppIds,
      desktops: orderedDesktops,
      activeDesktopId: state.activeDesktopId,
      activeDesktop,
      switchDesktop,
      switchDesktopByDelta,
      createDesktop,
      renameDesktop,
      removeDesktop,
      moveWindowToDesktop,
      canCreateDesktop: canCreateDesktop(state.desktops),
      canRemoveDesktop: canRemoveDesktop(state.desktops),
      switchNonce: state.switchNonce,
      switchDirection: state.switchDirection,
      projectsDeepLink,
      clearProjectsDeepLink,
    }),
    [
      state.windows,
      state.desktopReveal,
      state.activeDesktopId,
      state.desktops,
      state.switchNonce,
      state.switchDirection,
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
      isOnActiveDesktop,
      frontmostAppId,
      openAppIds,
      activeDesktopOpenAppIds,
      orderedDesktops,
      activeDesktop,
      switchDesktop,
      switchDesktopByDelta,
      createDesktop,
      renameDesktop,
      removeDesktop,
      moveWindowToDesktop,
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
