import type { Ref } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { DOCK_ITEMS } from '../../../os/apps'
import { DOCK_MAG } from '../../../os/designTokens'
import { useOsSettings } from '../../../os/OsSettingsContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import { useDockMagnification } from '../../../hooks/useDockMagnification'
import MacDockIcon, { type MacIconKind } from '../icons/MacDockIcon'

type DockEntry = {
  id: string
  label: string
  macIcon: MacIconKind
  appId?: (typeof DOCK_ITEMS)[number]['appId']
  isCloseAll?: boolean
  isShowDesktop?: boolean
  isSpotlight?: boolean
  isLaunchpad?: boolean
}

const APP_ENTRIES: DockEntry[] = [...DOCK_ITEMS]

const UTILITY_ENTRIES: DockEntry[] = [
  {
    id: 'launchpad',
    label: 'Launchpad',
    macIcon: 'launchpad',
    isLaunchpad: true,
  },
  {
    id: 'spotlight',
    label: 'Search',
    macIcon: 'search',
    isSpotlight: true,
  },
  {
    id: 'show-desktop',
    label: 'Show Desktop',
    macIcon: 'desktop',
    isShowDesktop: true,
  },
  {
    id: 'close-all',
    label: 'Close All',
    macIcon: 'close-windows',
    isCloseAll: true,
  },
]

function DockButton({
  item,
  base,
  scale,
  lift,
  running,
  active,
  label,
  pressed,
  onClick,
}: {
  item: DockEntry
  base: number
  scale: number
  lift: number
  running: boolean
  active: boolean
  label: string
  pressed?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-dock-item
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="os-dock-item group relative flex origin-bottom flex-col items-center justify-end transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]"
      style={{
        width: base,
        height: base + lift,
        transform: `translateY(${-lift}px) scale(${scale})`,
      }}
    >
      <span className="os-dock-tooltip type-label" role="tooltip">
        {label}
      </span>

      {/* Inner scale so press feedback works with inline magnification transform. */}
      <span className="os-dock-icon-press inline-flex origin-bottom transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-active:scale-[0.96]">
        <MacDockIcon kind={item.macIcon} size={base} />
      </span>

      <span
        aria-hidden
        className={`os-dock-indicator mt-1 h-1 w-1 rounded-full bg-[var(--accent)] transition-[opacity,transform,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] ${
          running || active ? 'opacity-100' : 'opacity-0'
        } ${active ? 'os-dock-indicator--active' : ''}`}
      />
    </button>
  )
}

export default function BottomDock({
  onOpenSpotlight,
  onToggleLaunchpad,
  launchpadOpen = false,
}: {
  onOpenSpotlight: () => void
  onToggleLaunchpad: () => void
  launchpadOpen?: boolean
}) {
  const {
    windows,
    toggleApp,
    closeAll,
    toggleShowDesktop,
    isActive,
    isShowDesktopActive,
  } = useWindowManager()
  const { desktop } = useOsSettings()
  const reduced = useOsReducedMotion()
  const magnify = desktop.dockMagnification && !reduced
  const { dockRef, scales, onMove, onLeave } = useDockMagnification(magnify)
  const base = desktop.dockIconSize

  if (!desktop.dockVisible) return null

  return (
    <div className="os-layer-dock pointer-events-none absolute inset-x-0 bottom-[0.7rem] z-[210] flex justify-center px-4 max-lg:hidden">
      <nav
        ref={dockRef as Ref<HTMLElement>}
        aria-label="Dock"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="pointer-events-auto glass-dock os-dock flex items-end gap-1 rounded-[var(--dock-radius)] px-3 pt-2 pb-1.5"
        style={{
          height: `calc(${base}px + 1.45rem)`,
        }}
      >
        <div className="os-dock-apps flex items-end gap-1">
          {APP_ENTRIES.map((item, index) => {
            const running =
              item.appId != null ? windows[item.appId].open : false
            const active = item.appId != null ? isActive(item.appId) : false
            const scale = magnify ? (scales[index] ?? 1) : 1
            const lift = (scale - 1) * DOCK_MAG.liftPx
            return (
              <DockButton
                key={item.id}
                item={item}
                base={base}
                scale={scale}
                lift={lift}
                running={running}
                active={active}
                label={item.label}
                onClick={() => {
                  if (item.appId) toggleApp(item.appId)
                }}
              />
            )
          })}
        </div>

        <span className="os-dock-separator" aria-hidden />

        <div className="os-dock-utilities flex items-end gap-1">
          {UTILITY_ENTRIES.map((item, index) => {
            const absoluteIndex = APP_ENTRIES.length + index
            const active = Boolean(
              (item.isShowDesktop && isShowDesktopActive) ||
                (item.isLaunchpad && launchpadOpen),
            )
            const scale = magnify ? (scales[absoluteIndex] ?? 1) : 1
            const lift = (scale - 1) * DOCK_MAG.liftPx
            const label = item.isShowDesktop
              ? isShowDesktopActive
                ? 'Restore Windows'
                : 'Show Desktop'
              : item.label
            return (
              <DockButton
                key={item.id}
                item={item}
                base={base}
                scale={scale}
                lift={lift}
                running={Boolean(item.isLaunchpad && launchpadOpen)}
                active={active}
                label={label}
                pressed={
                  item.isShowDesktop
                    ? isShowDesktopActive
                    : item.isLaunchpad
                      ? launchpadOpen
                      : undefined
                }
                onClick={() => {
                  if (item.isCloseAll) closeAll()
                  else if (item.isShowDesktop) toggleShowDesktop()
                  else if (item.isLaunchpad) onToggleLaunchpad()
                  else if (item.isSpotlight) onOpenSpotlight()
                }}
              />
            )
          })}
        </div>
      </nav>
    </div>
  )
}
