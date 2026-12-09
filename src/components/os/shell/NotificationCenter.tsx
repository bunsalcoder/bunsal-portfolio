import {
  faBellSlash,
  faBriefcase,
  faEnvelope,
  faFileLines,
  faFolderOpen,
  faGear,
  faLayerGroup,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useEffect, useMemo, useState } from 'react'
import { useNotifications } from '../../../os/NotificationContext'
import {
  formatNotificationTime,
  isSameDay,
  type NotificationSource,
  type OsNotification,
} from '../../../os/notifications'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'

type NotificationCenterProps = {
  id: string
  labelledBy: string
  onClose: () => void
}

const SOURCE_ICON: Record<NotificationSource, IconDefinition> = {
  system: faGear,
  projects: faFolderOpen,
  about: faUser,
  experience: faBriefcase,
  skills: faLayerGroup,
  resume: faFileLines,
  contact: faEnvelope,
  appearance: faGear,
}

const SOURCE_LABEL: Record<NotificationSource, string> = {
  system: 'BUNSAL OS',
  projects: 'Projects',
  about: 'About Me',
  experience: 'Experience',
  skills: 'Tech Stack',
  resume: 'Resume',
  contact: 'Contact',
  appearance: 'System Settings',
}

function groupNotifications(items: OsNotification[], now: Date) {
  const today: OsNotification[] = []
  const earlier: OsNotification[] = []
  for (const item of items) {
    const created = new Date(item.createdAt)
    if (!Number.isNaN(created.getTime()) && isSameDay(created, now)) {
      today.push(item)
    } else {
      earlier.push(item)
    }
  }
  return { today, earlier }
}

function NotificationRow({
  item,
  now,
  onOpen,
  onDismiss,
  onMarkRead,
}: {
  item: OsNotification
  now: Date
  onOpen: (appId: AppId) => void
  onDismiss: (id: string) => void
  onMarkRead: (id: string) => void
}) {
  return (
    <article
      className={`notification-item ${item.read ? '' : 'notification-item--unread'}`}
    >
      <div className="notification-item-icon" aria-hidden>
        <FontAwesomeIcon icon={SOURCE_ICON[item.source]} className="text-[13px]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="type-badge text-text-soft">{SOURCE_LABEL[item.source]}</p>
            <h3 className="type-nav mt-0.5 font-semibold text-text-primary">
              {item.title}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <time
              dateTime={item.createdAt}
              className="type-badge font-mono text-text-soft"
            >
              {formatNotificationTime(item.createdAt, now)}
            </time>
            <button
              type="button"
              aria-label={`Dismiss ${item.title}`}
              className="notification-dismiss"
              onClick={() => onDismiss(item.id)}
            >
              <FontAwesomeIcon icon={faXmark} className="text-[11px]" />
            </button>
          </div>
        </div>
        <p className="type-description mt-1 text-text-secondary">{item.message}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {item.actionAppId && item.actionLabel ? (
            <button
              type="button"
              className="notification-action"
              onClick={() => {
                onMarkRead(item.id)
                onOpen(item.actionAppId as AppId)
              }}
            >
              {item.actionLabel}
            </button>
          ) : null}
          {!item.read ? (
            <button
              type="button"
              className="notification-action notification-action--ghost"
              onClick={() => onMarkRead(item.id)}
            >
              Mark as read
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default function NotificationCenter({
  id,
  labelledBy,
  onClose,
}: NotificationCenterProps) {
  const { notifications, clearAll, dismiss, markRead } = useNotifications()
  const { openApp } = useWindowManager()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const { today, earlier } = useMemo(
    () => groupNotifications(notifications, now),
    [notifications, now],
  )

  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const openRelated = (appId: AppId) => {
    openApp(appId)
    onClose()
  }

  return (
    <div
      id={id}
      role="dialog"
      aria-labelledby={labelledBy}
      className="notification-center surface-popover"
    >
      <header className="notification-center-header">
        <div className="min-w-0">
          <h2 className="type-window text-text-primary">Notifications</h2>
          <p className="type-label mt-0.5 text-text-soft">{dateLabel}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {notifications.length > 0 ? (
            <button
              type="button"
              className="notification-header-btn"
              onClick={clearAll}
            >
              Clear All
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Close notifications"
            className="notification-header-icon"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
          </button>
        </div>
      </header>

      <div className="notification-center-body scrollbar-thin">
        {notifications.length === 0 ? (
          <div className="notification-empty">
            <span className="notification-empty-icon" aria-hidden>
              <FontAwesomeIcon icon={faBellSlash} />
            </span>
            <p className="type-nav font-semibold text-text-primary">
              No notifications
            </p>
            <p className="type-description mt-1 text-text-muted">
              Messages from apps and system events will appear here.
            </p>
          </div>
        ) : (
          <>
            {today.length > 0 ? (
              <section className="notification-group">
                <h3 className="notification-group-title">Today</h3>
                <div className="flex flex-col gap-2">
                  {today.map((item) => (
                    <NotificationRow
                      key={item.id}
                      item={item}
                      now={now}
                      onOpen={openRelated}
                      onDismiss={dismiss}
                      onMarkRead={markRead}
                    />
                  ))}
                </div>
              </section>
            ) : null}
            {earlier.length > 0 ? (
              <section className="notification-group">
                <h3 className="notification-group-title">Earlier</h3>
                <div className="flex flex-col gap-2">
                  {earlier.map((item) => (
                    <NotificationRow
                      key={item.id}
                      item={item}
                      now={now}
                      onOpen={openRelated}
                      onDismiss={dismiss}
                      onMarkRead={markRead}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
