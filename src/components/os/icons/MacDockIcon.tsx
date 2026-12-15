import { useId, type CSSProperties } from 'react'
import { ICON_APP } from '../../../os/designTokens'

export type MacIconKind =
  | 'finder'
  | 'contacts'
  | 'mail'
  | 'code'
  | 'briefcase'
  | 'notes'
  | 'settings'
  | 'trash'
  | 'close-windows'
  | 'layers'
  | 'user'
  | 'desktop'
  | 'search'
  | 'launchpad'
  | 'widgets'
  | 'timer'

const GRADIENTS: Record<
  MacIconKind,
  { from: string; mid: string; to: string; depth: string }
> = {
  finder: { from: '#7EC8F5', mid: '#3B9FE8', to: '#1A6FBF', depth: '#1A6FBF33' },
  contacts: { from: '#8AA8F0', mid: '#5B7FE0', to: '#3A5AB8', depth: '#3A5AB833' },
  mail: { from: '#74A8F5', mid: '#3D7AE8', to: '#2459C4', depth: '#2459C433' },
  code: { from: '#5AD4A0', mid: '#2BB87A', to: '#1A8F5C', depth: '#1A8F5C33' },
  briefcase: { from: '#F0B07A', mid: '#E08A45', to: '#C06528', depth: '#C0652833' },
  notes: { from: '#F0D878', mid: '#E0B83A', to: '#B89018', depth: '#B8901833' },
  settings: { from: '#C8CED8', mid: '#9AA3B0', to: '#6B7380', depth: '#6B738033' },
  trash: { from: '#A8B4C4', mid: '#7A8798', to: '#556070', depth: '#55607033' },
  'close-windows': {
    from: '#B8C0CC',
    mid: '#8A95A6',
    to: '#5E6A7A',
    depth: '#5E6A7A33',
  },
  layers: { from: '#8B9FE8', mid: '#5E74D4', to: '#4256B0', depth: '#4256B033' },
  user: { from: '#8AA8F0', mid: '#5B7FE0', to: '#3A5AB8', depth: '#3A5AB833' },
  desktop: { from: '#9BB6E8', mid: '#6A8FD4', to: '#4A6BB0', depth: '#4A6BB033' },
  search: { from: '#9BB8F0', mid: '#6F90E0', to: '#4A6BC4', depth: '#4A6BC433' },
  launchpad: { from: '#A8C4F5', mid: '#6E96E8', to: '#3F6BC8', depth: '#3F6BC833' },
  widgets: { from: '#7EC4E8', mid: '#4A96D4', to: '#2F6FB0', depth: '#2F6FB033' },
  timer: { from: '#F0A878', mid: '#E07848', to: '#C05028', depth: '#C0502833' },
}

/** Unified glyph stroke for stroked app artwork (@ 32 viewBox). */
const STROKE = 1.55

type MacDockIconProps = {
  kind: MacIconKind
  size?: number
  className?: string
  style?: CSSProperties
}

function Glyph({ kind }: { kind: MacIconKind }) {
  switch (kind) {
    case 'finder':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 11.5h12c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5H10c-.8 0-1.5-.7-1.5-1.5v-9c0-.8.7-1.5 1.5-1.5z" />
          <path d="M12 11.5V10c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2v1.5" />
        </g>
      )
    case 'contacts':
    case 'user':
      return (
        <g fill="white">
          <circle cx="16" cy="12.5" r="3.4" />
          <path d="M8.5 24c.8-4.2 3.6-6.2 7.5-6.2s6.7 2 7.5 6.2" opacity="0.95" />
        </g>
      )
    case 'mail':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        >
          <rect x="7.5" y="10" width="17" height="12" rx="2" />
          <path d="M8 11.5 16 17l8-5.5" />
        </g>
      )
    case 'code':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 11 8.5 16 12 21" />
          <path d="M20 11l3.5 5L20 21" />
          <path d="M17.2 10.5 14.8 21.5" />
        </g>
      )
    case 'briefcase':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        >
          <rect x="7" y="12" width="18" height="11" rx="2" />
          <path d="M12 12V10.5c0-1 .8-1.8 1.8-1.8h4.4c1 0 1.8.8 1.8 1.8V12" />
          <path d="M7 16.5h18" />
        </g>
      )
    case 'notes':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
        >
          <rect
            x="9"
            y="7.5"
            width="14"
            height="17"
            rx="2"
            fill="white"
            fillOpacity="0.18"
          />
          <path d="M12 12.5h8M12 16h8M12 19.5h5" />
        </g>
      )
    case 'settings':
      return (
        <g fill="white" fillRule="evenodd">
          <path d="M13.6 8.2h4.8l.4 1.55c.6.16 1.15.42 1.65.75l1.5-.65 2.15 2.15-.65 1.5c.33.5.59 1.05.75 1.65L25.8 13.6v4.8l-1.55.4c-.16.6-.42 1.15-.75 1.65l.65 1.5-2.15 2.15-1.5-.65c-.5.33-1.05.59-1.65.75L18.4 25.8h-4.8l-.4-1.55c-.6-.16-1.15-.42-1.65-.75l-1.5.65-2.15-2.15.65-1.5c-.33-.5-.59-1.05-.75-1.65L6.2 18.4v-4.8l1.55-.4c.16-.6.42-1.15.75-1.65l-.65-1.5 2.15-2.15 1.5.65c.5-.33 1.05-.59 1.65-.75L13.6 8.2zM16 12.55a3.45 3.45 0 1 0 0 6.9 3.45 3.45 0 0 0 0-6.9z" />
        </g>
      )
    case 'trash':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 12h12l-.9 11.2a2 2 0 0 1-2 1.8h-6.2a2 2 0 0 1-2-1.8L10 12z" />
          <path d="M8.5 12h15" />
          <path d="M13 12V9.8c0-.7.5-1.3 1.2-1.3h3.6c.7 0 1.2.6 1.2 1.3V12" />
          <path d="M14 15.2v5M18 15.2v5" />
        </g>
      )
    case 'close-windows':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="8.5" y="10.5" width="12" height="9.5" rx="1.4" />
          <path d="M11 10.5V9.2c0-.7.5-1.2 1.2-1.2h9.1c.7 0 1.2.5 1.2 1.2v7.2c0 .7-.5 1.2-1.2 1.2H20.5" />
          <path d="M11.8 13.8l5.4 5.4M17.2 13.8l-5.4 5.4" />
        </g>
      )
    case 'layers':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        >
          <path d="M16 8.5 24 13l-8 4.5L8 13l8-4.5z" />
          <path d="M8 16.2 16 20.7l8-4.5" />
          <path d="M8 19.4 16 23.9l8-4.5" />
        </g>
      )
    case 'desktop':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        >
          <rect x="7" y="8.5" width="18" height="12.5" rx="1.8" />
          <path d="M11 24.5h10" strokeLinecap="round" />
          <path d="M16 21v3.5" strokeLinecap="round" />
        </g>
      )
    case 'search':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
        >
          <circle cx="14.5" cy="14.5" r="5.2" />
          <path d="M18.4 18.4 23 23" />
        </g>
      )
    case 'launchpad':
      return (
        <g fill="white">
          <circle cx="11" cy="11" r="1.55" />
          <circle cx="16" cy="11" r="1.55" />
          <circle cx="21" cy="11" r="1.55" />
          <circle cx="11" cy="16" r="1.55" />
          <circle cx="16" cy="16" r="1.55" />
          <circle cx="21" cy="16" r="1.55" />
          <circle cx="11" cy="21" r="1.55" />
          <circle cx="16" cy="21" r="1.55" />
          <circle cx="21" cy="21" r="1.55" />
        </g>
      )
    case 'widgets':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        >
          <rect x="8" y="8" width="7" height="7" rx="1.6" />
          <rect x="17" y="8" width="7" height="7" rx="1.6" />
          <rect x="8" y="17" width="7" height="7" rx="1.6" />
          <rect x="17" y="17" width="7" height="7" rx="1.6" />
        </g>
      )
    case 'timer':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="16" cy="17" r="7.2" />
          <path d="M14 7.8h4" />
          <path d="M16 7.8v2.2" />
          <path d="M16 17v-3.8" />
          <path d="M16 17l3.2 2.2" />
        </g>
      )
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}

export default function MacDockIcon({
  kind,
  size = ICON_APP.dock,
  className = '',
  style,
}: MacDockIconProps) {
  const g = GRADIENTS[kind]
  const uid = useId().replace(/:/g, '')
  const id = `mac-icon-${kind}-${uid}`
  const shadowY = Math.max(1, Math.round(size * 0.08))
  const shadowBlur = Math.max(2, Math.round(size * 0.14))

  return (
    <span
      className={`mac-dock-icon relative inline-flex shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        filter: `drop-shadow(0 ${shadowY}px ${shadowBlur}px ${g.depth})`,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        aria-hidden
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={g.from} />
            <stop offset="48%" stopColor={g.mid} />
            <stop offset="100%" stopColor={g.to} />
          </linearGradient>
          <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="40%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <rect x="1" y="1" width="30" height="30" rx="7" />
          </clipPath>
        </defs>
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="7"
          fill={`url(#${id}-face)`}
        />
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="7"
          fill={`url(#${id}-shine)`}
          clipPath={`url(#${id}-clip)`}
        />
        <rect
          x="1.35"
          y="1.35"
          width="29.3"
          height="29.3"
          rx="6.6"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.65"
        />
        <Glyph kind={kind} />
      </svg>
    </span>
  )
}
