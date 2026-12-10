/**
 * Shared adaptive window geometry for BUNSAL OS.
 * Desktop targets are constrained by the available workspace / viewport.
 */

export type WindowRect = {
  x: number
  y: number
  width: number
  height: number
}

export type PreferredWindowSize = {
  width: number
  height: number
  minWidth?: number
  minHeight?: number
}

/** Desktop sizing targets from the window-manager usability spec. */
export const WINDOW_SIZE_RULES = {
  defaultWidth: 1080,
  defaultHeight: 720,
  minWidth: 720,
  minHeight: 500,
  /** Available viewport width minus this inset → max width */
  maxWidthInset: 64,
  /** Available viewport height minus this inset → max height */
  maxHeightInset: 112,
  /** Extra stage padding when centering / maximizing */
  stagePaddingX: 16,
  stagePaddingY: 12,
  /** Keep maximized windows clear of the floating dock */
  dockClearance: 88,
  /** Minimum title-bar strip that must remain reachable inside the stage */
  titlebarReachable: 44,
  /** Minimum horizontal strip that must remain grabbable */
  edgeReachable: 72,
  /** Desktop layout breakpoint (matches Tailwind `lg`) */
  desktopMinWidth: 1024,
} as const

export const DEFAULT_PREFERRED_SIZE: PreferredWindowSize = {
  width: WINDOW_SIZE_RULES.defaultWidth,
  height: WINDOW_SIZE_RULES.defaultHeight,
}

export function isDesktopViewport(
  viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280,
): boolean {
  return viewportWidth >= WINDOW_SIZE_RULES.desktopMinWidth
}

export function getViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 1280, height: 800 }
  }
  return { width: window.innerWidth, height: window.innerHeight }
}

export function getStageSize(stage?: HTMLElement | null) {
  if (stage) {
    const rect = stage.getBoundingClientRect()
    return {
      width: Math.max(0, Math.floor(rect.width)),
      height: Math.max(0, Math.floor(rect.height)),
    }
  }
  const viewport = getViewportSize()
  // Approximate stage when measuring before mount: viewport minus menubar.
  return {
    width: viewport.width,
    height: Math.max(0, viewport.height - 44),
  }
}

export function getMaxWindowSize(
  viewport = getViewportSize(),
  preferred?: PreferredWindowSize,
) {
  const maxWidth = Math.max(
    0,
    viewport.width - WINDOW_SIZE_RULES.maxWidthInset,
  )
  const maxHeight = Math.max(
    0,
    viewport.height - WINDOW_SIZE_RULES.maxHeightInset,
  )
  return {
    width: maxWidth,
    height: maxHeight,
    minWidth: preferred?.minWidth ?? WINDOW_SIZE_RULES.minWidth,
    minHeight: preferred?.minHeight ?? WINDOW_SIZE_RULES.minHeight,
  }
}

function clamp(value: number, min: number, max: number) {
  if (max < min) return Math.max(0, max)
  return Math.min(Math.max(value, min), max)
}

/**
 * Resolve a preferred size into a viewport-safe frame.
 * On very small viewports, mins soft-clamp to the available max.
 */
export function resolveWindowSize(
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  viewport = getViewportSize(),
): { width: number; height: number } {
  const limits = getMaxWindowSize(viewport, preferred)
  const softMinW = Math.min(limits.minWidth, limits.width)
  const softMinH = Math.min(limits.minHeight, limits.height)

  const width = clamp(
    preferred.width || WINDOW_SIZE_RULES.defaultWidth,
    softMinW,
    Math.max(softMinW, limits.width),
  )
  const height = clamp(
    preferred.height || WINDOW_SIZE_RULES.defaultHeight,
    softMinH,
    Math.max(softMinH, limits.height),
  )

  return {
    width: Math.max(0, Math.round(width)),
    height: Math.max(0, Math.round(height)),
  }
}

export function centerWindowRect(
  size: { width: number; height: number },
  stage = getStageSize(),
): WindowRect {
  const padX = WINDOW_SIZE_RULES.stagePaddingX
  const padY = WINDOW_SIZE_RULES.stagePaddingY
  const usableW = Math.max(0, stage.width - padX * 2)
  const usableH = Math.max(0, stage.height - padY * 2)
  const width = Math.min(size.width, usableW || size.width)
  const height = Math.min(size.height, usableH || size.height)

  return {
    x: Math.round(padX + Math.max(0, (usableW - width) / 2)),
    y: Math.round(padY + Math.max(0, (usableH - height) / 2)),
    width: Math.round(width),
    height: Math.round(height),
  }
}

export function createDefaultRect(
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  stage?: HTMLElement | null,
): WindowRect {
  const viewport = getViewportSize()
  const size = resolveWindowSize(preferred, viewport)
  return centerWindowRect(size, getStageSize(stage))
}

export function createMaximizedRect(stage?: HTMLElement | null): WindowRect {
  const bounds = getStageSize(stage)
  const padX = WINDOW_SIZE_RULES.stagePaddingX
  const padY = WINDOW_SIZE_RULES.stagePaddingY
  const bottom = Math.max(
    padY,
    Math.min(WINDOW_SIZE_RULES.dockClearance, Math.floor(bounds.height * 0.2)),
  )

  return {
    x: padX,
    y: padY,
    width: Math.max(0, bounds.width - padX * 2),
    height: Math.max(0, bounds.height - padY - bottom),
  }
}

/** Keep a rect inside the stage and within min/max rules. */
export function clampWindowRect(
  rect: WindowRect,
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  stage?: HTMLElement | null,
): WindowRect {
  const viewport = getViewportSize()
  const bounds = getStageSize(stage)
  const limits = getMaxWindowSize(viewport, preferred)
  const softMinW = Math.min(limits.minWidth, limits.width, bounds.width)
  const softMinH = Math.min(limits.minHeight, limits.height, bounds.height)

  const maxW = Math.max(softMinW, Math.min(limits.width, bounds.width))
  const maxH = Math.max(softMinH, Math.min(limits.height, bounds.height))

  const width = clamp(rect.width, softMinW, maxW)
  const height = clamp(rect.height, softMinH, maxH)

  // Keep a reachable title-bar / edge strip inside the workspace so windows
  // cannot be dragged fully off-screen past menu bar / dock interaction zones.
  const minVisibleX = Math.min(WINDOW_SIZE_RULES.edgeReachable, width)
  const minVisibleY = Math.min(WINDOW_SIZE_RULES.titlebarReachable, height)
  const minX = Math.min(0, bounds.width - minVisibleX)
  const minY = 0
  const maxX = Math.max(minX, bounds.width - minVisibleX)
  const maxY = Math.max(minY, bounds.height - minVisibleY)

  return {
    x: clamp(rect.x, minX, maxX),
    y: clamp(rect.y, minY, maxY),
    width: Math.round(width),
    height: Math.round(height),
  }
}

export type ResizeHandle =
  | 'n'
  | 's'
  | 'e'
  | 'w'
  | 'ne'
  | 'nw'
  | 'se'
  | 'sw'

export function applyResizeDelta(
  origin: WindowRect,
  handle: ResizeHandle,
  dx: number,
  dy: number,
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  stage?: HTMLElement | null,
): WindowRect {
  let { x, y, width, height } = origin

  const resizeEast = handle.includes('e')
  const resizeWest = handle.includes('w')
  const resizeSouth = handle.includes('s')
  const resizeNorth = handle.includes('n')

  if (resizeEast) width += dx
  if (resizeWest) {
    x += dx
    width -= dx
  }
  if (resizeSouth) height += dy
  if (resizeNorth) {
    y += dy
    height -= dy
  }

  // Re-clamp against mins while preserving the anchored edge.
  const viewport = getViewportSize()
  const bounds = getStageSize(stage)
  const limits = getMaxWindowSize(viewport, preferred)
  const softMinW = Math.min(limits.minWidth, limits.width, bounds.width)
  const softMinH = Math.min(limits.minHeight, limits.height, bounds.height)

  if (width < softMinW) {
    if (resizeWest) x -= softMinW - width
    width = softMinW
  }
  if (height < softMinH) {
    if (resizeNorth) y -= softMinH - height
    height = softMinH
  }

  return clampWindowRect({ x, y, width, height }, preferred, stage)
}

export function offsetRect(
  rect: WindowRect,
  dx: number,
  dy: number,
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  stage?: HTMLElement | null,
): WindowRect {
  return clampWindowRect(
    {
      ...rect,
      x: rect.x + dx,
      y: rect.y + dy,
    },
    preferred,
    stage,
  )
}

/**
 * Subtle open cascade for newly launched windows.
 * Steps wrap so large stacks stay inside the stage instead of marching off-screen.
 */
export const WINDOW_CASCADE = {
  stepX: 36,
  stepY: 32,
  maxSteps: 6,
} as const

/**
 * Place a first-open window with a cascade offset based on how many windows
 * are already open on the desktop. Restores / focus / reopen use saved rects
 * instead — call this only for virgin session geometry.
 */
export function cascadeOpenRect(
  preferred: PreferredWindowSize = DEFAULT_PREFERRED_SIZE,
  openCountOnDesktop = 0,
  stage?: HTMLElement | null,
): WindowRect {
  const base = createDefaultRect(preferred, stage)
  const step =
    ((openCountOnDesktop % WINDOW_CASCADE.maxSteps) +
      WINDOW_CASCADE.maxSteps) %
    WINDOW_CASCADE.maxSteps
  if (step === 0) return base
  return offsetRect(
    base,
    step * WINDOW_CASCADE.stepX,
    step * WINDOW_CASCADE.stepY,
    preferred,
    stage,
  )
}
