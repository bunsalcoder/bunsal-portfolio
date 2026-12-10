import { faSliders } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState } from 'react'

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

type MobileStatusBarProps = {
  onOpenControlCenter: () => void
  elevated?: boolean
}

export default function MobileStatusBar({
  onOpenControlCenter,
  elevated = false,
}: MobileStatusBarProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <header
      className={`os-mobile-status-bar${elevated ? ' os-mobile-status-bar--elevated' : ''}`}
    >
      <time className="os-mobile-status-time" dateTime={now.toISOString()}>
        {formatTime(now)}
      </time>
      <button
        type="button"
        className="os-mobile-status-cc"
        aria-label="Open Control Center"
        title="Control Center"
        onClick={onOpenControlCenter}
      >
        <span className="os-mobile-status-pill" aria-hidden>
          <span className="os-mobile-status-signal" />
          <span className="os-mobile-status-signal os-mobile-status-signal--mid" />
          <span className="os-mobile-status-signal os-mobile-status-signal--hi" />
        </span>
        <span className="os-mobile-status-cc-glyph" aria-hidden>
          <FontAwesomeIcon icon={faSliders} />
        </span>
      </button>
    </header>
  )
}
