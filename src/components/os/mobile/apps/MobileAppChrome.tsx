import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import type { AppId } from '../../../../os/types'
import { useWindowManager } from '../../../../os/WindowManagerContext'

/** Shared scroll surface for mobile portfolio applications. */
export function MobileAppScroll({
  children,
  className = '',
  'aria-label': ariaLabel,
}: {
  children: ReactNode
  className?: string
  'aria-label'?: string
}) {
  return (
    <div
      className={`os-mapp-scroll scrollbar-thin ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="os-mapp-scroll-inner">{children}</div>
    </div>
  )
}

export function MobileAppSection({
  title,
  description,
  children,
  id,
}: {
  title?: string
  description?: string
  children: ReactNode
  id?: string
}) {
  return (
    <section className="os-mapp-section" id={id}>
      {title ? (
        <header className="os-mapp-section-header">
          <h2 className="os-mapp-section-title">{title}</h2>
          {description ? (
            <p className="os-mapp-section-desc">{description}</p>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

/** Cross-app jump using the existing window manager open path. */
export function MobileAppJump({
  appId,
  label,
}: {
  appId: AppId
  label: string
}) {
  const { openApp } = useWindowManager()

  return (
    <button
      type="button"
      className="os-mapp-jump"
      onClick={() => openApp(appId)}
    >
      <span>{label}</span>
      <FontAwesomeIcon icon={faArrowRight} aria-hidden />
    </button>
  )
}

export function MobileAppJumpRow({ children }: { children: ReactNode }) {
  return <div className="os-mapp-jump-row">{children}</div>
}
