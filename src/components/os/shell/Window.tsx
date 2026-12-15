import { AnimatePresence, motion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP, MOTION } from '../../../os/designTokens'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import { mobileAppTitle } from '../../../os/mobileApps'
import {
  applyResizeDelta,
  isDesktopViewport,
  offsetRect,
  type ResizeHandle,
  type WindowRect,
} from '../../../os/windowGeometry'
import MacDockIcon from '../icons/MacDockIcon'

type WindowProps = {
  id: AppId
  children: ReactNode
  toolbar?: ReactNode
  /** Optional actions aligned to the right of the title bar. */
  titleActions?: ReactNode
  sidebar?: ReactNode
  sidebarClassName?: string
  bodyClassName?: string
}

const windowMotion = {
  duration: MOTION.smooth / 1000,
  ease: [0.22, 1, 0.36, 1] as const,
}

const RESIZE_HANDLES: ResizeHandle[] = [
  'n',
  's',
  'e',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
]

type DragSession = {
  pointerId: number
  startX: number
  startY: number
  origin: WindowRect
}

type ResizeSession = DragSession & {
  handle: ResizeHandle
}

function TrafficLights({
  id,
  maximized,
}: {
  id: AppId
  maximized: boolean
}) {
  const { closeApp, minimizeApp, toggleMaximize, focusApp } = useWindowManager()
  const title = APP_BY_ID[id].title

  return (
    <div
      className="os-window-controls"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="traffic-btn traffic-close"
        aria-label={`Close ${title}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          closeApp(id)
        }}
      >
        <span className="traffic-dot" aria-hidden />
        <span className="traffic-glyph" aria-hidden>
          ×
        </span>
      </button>
      <button
        type="button"
        className="traffic-btn traffic-min"
        aria-label={`Minimize ${title}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          minimizeApp(id)
        }}
      >
        <span className="traffic-dot" aria-hidden />
        <span className="traffic-glyph" aria-hidden>
          −
        </span>
      </button>
      <button
        type="button"
        className="traffic-btn traffic-max"
        aria-label={maximized ? `Restore ${title}` : `Maximize ${title}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          focusApp(id)
          toggleMaximize(id)
        }}
      >
        <span className="traffic-dot" aria-hidden />
        <span className="traffic-glyph" aria-hidden>
          +
        </span>
      </button>
    </div>
  )
}

function TitleIdentity({ id }: { id: AppId }) {
  const meta = APP_BY_ID[id]
  return (
    <div className="os-window-identity">
      <span className="os-window-icon" aria-hidden>
        <MacDockIcon kind={meta.macIcon} size={ICON_APP.inline} />
      </span>
      <h2 className="os-window-title">{meta.title}</h2>
    </div>
  )
}

function TitleActions({ children }: { children?: ReactNode }) {
  return (
    <div className="os-window-title-actions">
      {children ?? <span className="os-window-title-spacer" aria-hidden />}
    </div>
  )
}

export default function Window({
  id,
  children,
  toolbar,
  titleActions,
  sidebar,
  sidebarClassName = '',
  bodyClassName,
}: WindowProps) {
  const {
    windows,
    focusApp,
    toggleMaximize,
    setWindowRect,
    isActive,
    isOnActiveDesktop,
  } = useWindowManager()
  const { mode: presentation } = useOsPresentation()
  const reduced = useOsReducedMotion()
  const win = windows[id]
  const meta = APP_BY_ID[id]
  /** Keep the frame mounted while the app is open so minimize can disable hits immediately. */
  const mounted = win.open
  const onActiveDesktop = isOnActiveDesktop(id)
  /** Hidden on inactive virtual desktops without closing or remounting the app. */
  const shown = mounted && !win.minimized && onActiveDesktop
  const active = isActive(id)
  const mobilePresentation = presentation === 'mobile'

  const [desktopViewport, setDesktopViewport] = useState(() =>
    isDesktopViewport(),
  )
  const desktop = !mobilePresentation && desktopViewport
  const dragRef = useRef<DragSession | null>(null)
  const resizeRef = useRef<ResizeSession | null>(null)
  const [liveRect, setLiveRect] = useState<WindowRect | null>(null)

  useEffect(() => {
    if (mobilePresentation) return
    const media = window.matchMedia('(min-width: 1024px)')
    const sync = () => setDesktopViewport(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [mobilePresentation])

  const displayRect = liveRect ?? win.rect

  const onTitlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      focusApp(id)

      if (win.maximized || !isDesktopViewport()) return

      const target = event.target as HTMLElement
      if (
        target.closest(
          'button, a, input, select, textarea, [role="button"], .os-window-controls',
        )
      ) {
        return
      }

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: win.rect,
      }
      setLiveRect(win.rect)
      event.currentTarget.setPointerCapture(event.pointerId)
      event.preventDefault()
    },
    [focusApp, id, win.maximized, win.rect],
  )

  const onTitlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      const next = offsetRect(
        drag.origin,
        event.clientX - drag.startX,
        event.clientY - drag.startY,
        meta.preferredSize,
        document.getElementById('os-window-stage'),
      )
      setLiveRect(next)
    },
    [meta.preferredSize],
  )

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      dragRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      const next = offsetRect(
        drag.origin,
        event.clientX - drag.startX,
        event.clientY - drag.startY,
        meta.preferredSize,
        document.getElementById('os-window-stage'),
      )
      setWindowRect(id, next)
      setLiveRect(null)
    },
    [id, meta.preferredSize, setWindowRect],
  )

  const onTitleDoubleClick = useCallback(() => {
    focusApp(id)
    toggleMaximize(id)
  }, [focusApp, id, toggleMaximize])

  const onResizePointerDown = useCallback(
    (handle: ResizeHandle, event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0 || win.maximized || !isDesktopViewport()) return
      event.stopPropagation()
      event.preventDefault()
      focusApp(id)
      resizeRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: win.rect,
        handle,
      }
      setLiveRect(win.rect)
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [focusApp, id, win.maximized, win.rect],
  )

  const onResizePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const session = resizeRef.current
      if (!session || session.pointerId !== event.pointerId) return
      const next = applyResizeDelta(
        session.origin,
        session.handle,
        event.clientX - session.startX,
        event.clientY - session.startY,
        meta.preferredSize,
        document.getElementById('os-window-stage'),
      )
      setLiveRect(next)
    },
    [meta.preferredSize],
  )

  const endResize = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const session = resizeRef.current
      if (!session || session.pointerId !== event.pointerId) return
      resizeRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      const next = applyResizeDelta(
        session.origin,
        session.handle,
        event.clientX - session.startX,
        event.clientY - session.startY,
        meta.preferredSize,
        document.getElementById('os-window-stage'),
      )
      setWindowRect(id, next)
      setLiveRect(null)
    },
    [id, meta.preferredSize, setWindowRect],
  )

  const contentClass = `os-app-content scrollbar-thin ${
    bodyClassName ?? 'os-app-content--padded'
  }`.trim()

  const titlePointerHandlers = {
    onPointerDown: onTitlePointerDown,
    onPointerMove: onTitlePointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onDoubleClick: onTitleDoubleClick,
  }

  const frameStyle: CSSProperties | undefined = desktop
    ? {
        left: displayRect.x,
        top: displayRect.y,
        width: displayRect.width,
        height: displayRect.height,
        zIndex: win.zIndex,
      }
    : { zIndex: win.zIndex }

  // Dedicated mobile surface — no traffic lights, drag, or desktop window chrome.
  if (mobilePresentation) {
    const mobileShown = mounted && !win.minimized && active
    return (
      <AnimatePresence>
        {mounted ? (
          <motion.section
            key={`mobile-${id}`}
            role="region"
            aria-label={mobileAppTitle(id)}
            aria-hidden={mobileShown ? undefined : true}
            data-active={active ? 'true' : 'false'}
            data-minimized={win.minimized ? 'true' : 'false'}
            data-os-mobile-app={id}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{
              opacity: mobileShown ? 1 : 0,
              y: mobileShown ? 0 : 8,
            }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            transition={reduced ? { duration: 0 } : windowMotion}
            style={{ pointerEvents: mobileShown ? 'auto' : 'none' }}
            className={[
              'os-mobile-window',
              mobileShown ? 'os-mobile-window--active' : 'os-mobile-window--idle',
            ].join(' ')}
          >
            {sidebar ? (
              <div className="os-mobile-window-split">
                <aside className={`os-app-sidebar ${sidebarClassName}`.trim()}>
                  <div className="os-app-sidebar-body">{sidebar}</div>
                </aside>
                <div className="os-mobile-window-main">
                  {toolbar ? (
                    <div className="os-app-toolbar">{toolbar}</div>
                  ) : null}
                  <div className={contentClass}>{children}</div>
                </div>
              </div>
            ) : (
              <>
                {toolbar ? <div className="os-app-toolbar">{toolbar}</div> : null}
                <div className={contentClass}>{children}</div>
              </>
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>
    )
  }

  return (
    <AnimatePresence>
      {mounted ? (
        <motion.section
          key={id}
          role="dialog"
          aria-label={meta.title}
          aria-modal={false}
          aria-hidden={shown ? undefined : true}
          data-active={active ? 'true' : 'false'}
          data-maximized={win.maximized ? 'true' : 'false'}
          data-minimized={win.minimized ? 'true' : 'false'}
          data-desktop-id={win.desktopId}
          data-desktop-hidden={onActiveDesktop ? 'false' : 'true'}
          initial={reduced ? false : { opacity: 0, scale: 0.985 }}
          animate={{
            // Keep inactive windows readable; motion opacity must honor active state
            // because inline motion styles override `.os-window--inactive` opacity.
            opacity: shown ? (active ? 1 : 0.97) : 0,
            scale: shown ? 1 : 0.985,
          }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          transition={reduced ? { duration: 0 } : windowMotion}
          onPointerDownCapture={() => {
            if (!shown) return
            focusApp(id)
          }}
          style={{
            ...frameStyle,
            // Immediate hit-test disable on minimize (do not wait for fade).
            pointerEvents: shown ? 'auto' : 'none',
          }}
          className={[
            'os-window glass-window',
            active ? 'os-window--active' : 'os-window--inactive',
            win.maximized ? 'os-window--maximized' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {sidebar ? (
            <div className="os-window-split">
              <aside className={`os-app-sidebar ${sidebarClassName}`.trim()}>
                <div className="os-app-sidebar-chrome group/title">
                  <TrafficLights id={id} maximized={win.maximized} />
                </div>
                <div className="os-app-sidebar-body">{sidebar}</div>
              </aside>

              <div className="os-window-main">
                <header
                  className="os-window-titlebar os-window-titlebar--pane group/title"
                  {...titlePointerHandlers}
                >
                  <TitleIdentity id={id} />
                  <TitleActions>{titleActions}</TitleActions>
                </header>
                {toolbar ? <div className="os-app-toolbar">{toolbar}</div> : null}
                <div className={contentClass}>{children}</div>
              </div>
            </div>
          ) : (
            <>
              <header
                className="os-window-titlebar group/title"
                {...titlePointerHandlers}
              >
                <TrafficLights id={id} maximized={win.maximized} />
                <TitleIdentity id={id} />
                <TitleActions>{titleActions}</TitleActions>
              </header>
              {toolbar ? <div className="os-app-toolbar">{toolbar}</div> : null}
              <div className={contentClass}>{children}</div>
            </>
          )}

          {desktop && !win.maximized && shown
            ? RESIZE_HANDLES.map((handle) => (
                <div
                  key={handle}
                  className={`os-window-resize os-window-resize--${handle}`}
                  data-handle={handle}
                  onPointerDown={(event) => onResizePointerDown(handle, event)}
                  onPointerMove={onResizePointerMove}
                  onPointerUp={endResize}
                  onPointerCancel={endResize}
                />
              ))
            : null}
        </motion.section>
      ) : null}
    </AnimatePresence>
  )
}
