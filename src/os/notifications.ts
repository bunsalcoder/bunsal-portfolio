import type { AppId } from './types'

export type NotificationSource = AppId | 'system'

export type OsNotification = {
  id: string
  source: NotificationSource
  title: string
  message: string
  createdAt: string
  read: boolean
  actionLabel?: string
  actionAppId?: AppId
}

/** Input for a new notification — callers never set createdAt/read. */
export type NotificationInput = {
  source: NotificationSource
  title: string
  message: string
  /** Stable id for duplicate prevention; defaults to a random UUID. */
  id?: string
  actionLabel?: string
  actionAppId?: AppId
}

/** Legacy first-visit demo seeds — stripped on read so production stays event-driven. */
const LEGACY_DEMO_NOTIFICATION_IDS = new Set([
  'demo-welcome',
  'demo-projects',
  'demo-resume',
])

export const NOTIFICATIONS_STORAGE_KEY = 'os-notifications'

export function createNotification(
  input: NotificationInput,
  now = new Date(),
): OsNotification {
  return {
    id: input.id ?? crypto.randomUUID(),
    source: input.source,
    title: input.title,
    message: input.message,
    createdAt: now.toISOString(),
    read: false,
    actionLabel: input.actionLabel,
    actionAppId: input.actionAppId,
  }
}

export function isLegacyDemoNotification(item: OsNotification) {
  return (
    LEGACY_DEMO_NOTIFICATION_IDS.has(item.id) || item.id.startsWith('demo-')
  )
}

export function readStoredNotifications(): OsNotification[] | null {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return null
    return parsed.filter(isOsNotification).filter((item) => !isLegacyDemoNotification(item))
  } catch {
    return null
  }
}

export function writeStoredNotifications(items: OsNotification[]) {
  localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(items))
}

function isOsNotification(value: unknown): value is OsNotification {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.source === 'string' &&
    typeof item.title === 'string' &&
    typeof item.message === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.read === 'boolean'
  )
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function formatNotificationTime(iso: string, now = new Date()) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (isSameDay(date, now)) {
    return date.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    })
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}
