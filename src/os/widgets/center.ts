/**
 * Widget Center catalog — desktop information widgets hosted in the
 * floating Widget Center panel (not the always-on profile card).
 */

export const WIDGET_CENTER_IDS = [
  'weather',
  'worldClock',
  'calendar',
  'systemMonitor',
  'focusTimer',
] as const

export type WidgetCenterId = (typeof WIDGET_CENTER_IDS)[number]

export type WidgetCenterMeta = {
  id: WidgetCenterId
  label: string
  description: string
  /** When true, the card spans the full Widget Center grid width. */
  fullWidth?: boolean
  /** DesktopPreferences boolean key that gates visibility. */
  visibilityKey:
    | 'showWeatherWidget'
    | 'showWorldClockWidget'
    | 'showCalendarWidget'
    | 'showSystemMonitorWidget'
    | 'showFocusTimerWidget'
}

export const WIDGET_CENTER_META: Record<WidgetCenterId, WidgetCenterMeta> = {
  weather: {
    id: 'weather',
    label: 'Weather',
    description:
      'Live conditions via Open-Meteo (non-commercial). Choose a city or allow a one-time location check on the widget.',
    visibilityKey: 'showWeatherWidget',
  },
  worldClock: {
    id: 'worldClock',
    label: 'World Clock',
    description:
      'Live local times for pinned cities using IANA timezones. Add, remove, and reorder cities on the widget.',
    visibilityKey: 'showWorldClockWidget',
  },
  calendar: {
    id: 'calendar',
    label: 'Calendar',
    description:
      'Local month view with personal events stored only on this device. No seeded appointments.',
    visibilityKey: 'showCalendarWidget',
  },
  systemMonitor: {
    id: 'systemMonitor',
    label: 'System Monitor',
    description:
      'Browser runtime, online status, page uptime, and optional heap/network info. Never invents CPU, disk, or system RAM.',
    visibilityKey: 'showSystemMonitorWidget',
  },
  focusTimer: {
    id: 'focusTimer',
    label: 'Focus Timer',
    description:
      'Pomodoro-style focus and break timer with session tracking. Preferences and active deadline persist on this device.',
    visibilityKey: 'showFocusTimerWidget',
  },
}

export const DEFAULT_WIDGET_CENTER_ORDER: WidgetCenterId[] = [
  'weather',
  'worldClock',
  'calendar',
  'systemMonitor',
  'focusTimer',
]

export function isWidgetCenterId(value: unknown): value is WidgetCenterId {
  return (
    typeof value === 'string' &&
    (WIDGET_CENTER_IDS as readonly string[]).includes(value)
  )
}

/** Deduplicate, drop unknowns, and append any missing defaults in catalog order. */
export function sanitizeWidgetCenterOrder(
  value: unknown,
): WidgetCenterId[] {
  const seen = new Set<WidgetCenterId>()
  const next: WidgetCenterId[] = []

  if (Array.isArray(value)) {
    for (const entry of value) {
      if (!isWidgetCenterId(entry) || seen.has(entry)) continue
      seen.add(entry)
      next.push(entry)
    }
  }

  for (const id of DEFAULT_WIDGET_CENTER_ORDER) {
    if (seen.has(id)) continue
    seen.add(id)
    next.push(id)
  }

  return next
}

export function moveWidgetCenterOrder(
  order: readonly WidgetCenterId[],
  id: WidgetCenterId,
  direction: 'up' | 'down',
): WidgetCenterId[] {
  const next = sanitizeWidgetCenterOrder(order)
  const index = next.indexOf(id)
  if (index < 0) return next
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= next.length) return next
  const swap = next[target]!
  next[target] = next[index]!
  next[index] = swap
  return next
}

/**
 * Mobile dashboard presentation order — keeps relative preference order but
 * demotes System Monitor so Weather / World Clock / Calendar / Focus Timer
 * stay more prominent. Does not mutate persisted desktop prefs.
 */
export function mobileDashboardWidgetOrder(
  order: readonly WidgetCenterId[],
): WidgetCenterId[] {
  const sanitized = sanitizeWidgetCenterOrder(order)
  const primary = sanitized.filter((id) => id !== 'systemMonitor')
  const secondary = sanitized.filter((id) => id === 'systemMonitor')
  return [...primary, ...secondary]
}
