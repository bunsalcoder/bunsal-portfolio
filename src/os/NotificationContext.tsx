import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  createNotification,
  readStoredNotifications,
  writeStoredNotifications,
  type NotificationInput,
  type OsNotification,
} from './notifications'

type NotificationContextValue = {
  notifications: OsNotification[]
  unreadCount: number
  push: (input: NotificationInput) => void
  markRead: (id: string) => void
  markAllRead: () => void
  dismiss: (id: string) => void
  clearAll: () => void
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

function loadInitialNotifications(): OsNotification[] {
  const stored = readStoredNotifications()
  // Session history persists via localStorage; first visit starts empty.
  // Never seed fake / decorative notifications.
  return stored ?? []
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<OsNotification[]>(
    loadInitialNotifications,
  )

  useEffect(() => {
    writeStoredNotifications(notifications)
  }, [notifications])

  const push = useCallback((input: NotificationInput) => {
    setNotifications((prev) => {
      const next = createNotification(input)
      // One event id → one notification (ignore accidental duplicate pushes).
      if (prev.some((item) => item.id === next.id)) return prev
      return [next, ...prev]
    })
  }, [])

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    )
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
  }, [])

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const unreadCount = useMemo(
    () => notifications.reduce((count, item) => count + (item.read ? 0 : 1), 0),
    [notifications],
  )

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      push,
      markRead,
      markAllRead,
      dismiss,
      clearAll,
    }),
    [
      notifications,
      unreadCount,
      push,
      markRead,
      markAllRead,
      dismiss,
      clearAll,
    ],
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }
  return ctx
}
