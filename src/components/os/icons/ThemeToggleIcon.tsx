import { useId } from 'react'

export default function ThemeToggleIcon({ night }: { night: boolean }) {
  const maskId = `os-theme-${useId().replace(/:/g, '')}`

  return (
    <svg
      className={`os-theme-toggle${night ? ' os-theme-toggle--night' : ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="os-theme-toggle__bite" cx="16.4" cy="8.2" r="7.1" fill="#000" />
        </mask>
      </defs>
      <g
        className="os-theme-toggle__rays"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M12 2.4v2.1M12 19.5v2.1M2.4 12h2.1M19.5 12h2.1M5.1 5.1l1.5 1.5M17.4 17.4l1.5 1.5M18.9 5.1l-1.5 1.5M6.6 17.4l-1.5 1.5" />
      </g>
      <circle
        className="os-theme-toggle__core"
        cx="12"
        cy="12"
        r="4.35"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </svg>
  )
}
