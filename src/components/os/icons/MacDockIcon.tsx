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
  finder: { from: '#73E0FF', mid: '#2694FF', to: '#0B57D8', depth: '#0B57D855' },
  contacts: { from: '#7DA0FF', mid: '#566EF6', to: '#3A46D4', depth: '#3A46D455' },
  user: { from: '#7DA0FF', mid: '#566EF6', to: '#3A46D4', depth: '#3A46D455' },
  code: { from: '#FF9E7D', mid: '#FF6B4A', to: '#E64225', depth: '#E6422555' },
  briefcase: { from: '#5DE6C8', mid: '#1EBA9C', to: '#0D8A73', depth: '#0D8A7355' },
  layers: { from: '#C98BFF', mid: '#9254F5', to: '#672AD6', depth: '#672AD655' },
  notes: { from: '#FFFFFF', mid: '#F4F6FB', to: '#DFE5F2', depth: '#1E293B38' },
  mail: { from: '#69F08D', mid: '#2AD05B', to: '#11A33C', depth: '#11A33C55' },
  settings: { from: '#D6DCE6', mid: '#98A1B0', to: '#5E6675', depth: '#3F475655' },
  trash: { from: '#CBD2DE', mid: '#8F9AA9', to: '#5B6575', depth: '#5B657550' },
  'close-windows': {
    from: '#D2D9E4',
    mid: '#939FB0',
    to: '#5C6778',
    depth: '#5C677850',
  },
  desktop: { from: '#7CC6FF', mid: '#3689F5', to: '#1958CC', depth: '#1958CC55' },
  search: { from: '#A6C0FF', mid: '#6384F2', to: '#3A54D4', depth: '#3A54D450' },
  launchpad: { from: '#F9FBFF', mid: '#E8EEF8', to: '#CFD9EC', depth: '#1E293B35' },
  widgets: { from: '#7CE2FF', mid: '#2CA7F8', to: '#0D6ED1', depth: '#0D6ED155' },
  timer: { from: '#FFB585', mid: '#FF6E3A', to: '#D83B12', depth: '#D83B1255' },
}

/** macOS/iOS continuous-corner squircle (superellipse, n=5) in a 30x30 box. */
const SQUIRCLE = (() => {
  const n = 5
  const r = 15
  const pts: string[] = []
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * Math.PI * 2
    const c = Math.cos(t)
    const sn = Math.sin(t)
    const x = 16 + r * Math.sign(c) * Math.abs(c) ** (2 / n)
    const y = 16 + r * Math.sign(sn) * Math.abs(sn) ** (2 / n)
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
})()

type MacDockIconProps = {
  kind: MacIconKind
  size?: number
  className?: string
  style?: CSSProperties
}

function Glyph({ kind }: { kind: MacIconKind }) {
  switch (kind) {
    case 'contacts':
    case 'user':
      return (
        <g>
          <circle
            cx="16"
            cy="16"
            r="9.8"
            fill="rgba(255,255,255,0.22)"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="12.5" r="3.4" fill="white" />
          <path
            fill="white"
            d="M9.7 23.1c1.3-3.1 3.6-4.7 6.3-4.7s5 1.6 6.3 4.7a9.2 9.2 0 0 1-12.6 0z"
          />
        </g>
      )
    case 'code':
      return (
        <g>
          <path
            fill="rgba(255,255,255,0.52)"
            d="M6.8 9.2c0-1.1.9-2 2-2h4.1c.6 0 1.2.3 1.5.8l1.1 1.4h7.7c1.1 0 2 .9 2 2v2H6.8V9.2z"
          />
          <rect
            x="6.4"
            y="10.8"
            width="19.2"
            height="13.6"
            rx="2.8"
            fill="white"
          />
          <g
            fill="none"
            stroke="#E54828"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13 15.2 10.4 17.7 13 20.2" />
            <path d="M19 15.2l2.6 2.5-2.6 2.5" />
            <path d="M16.9 14.5 15.1 20.9" />
          </g>
        </g>
      )
    case 'finder':
    case 'briefcase':
      return (
        <g>
          <path
            fill="none"
            stroke="white"
            strokeWidth="1.8"
            d="M12.6 10.8V9.4c0-.9.7-1.6 1.6-1.6h3.6c.9 0 1.6.7 1.6 1.6v1.4"
          />
          <rect
            x="6.4"
            y="10.6"
            width="19.2"
            height="13.4"
            rx="2.8"
            fill="white"
            fillOpacity="0.92"
          />
          <path
            fill="#119079"
            fillOpacity="0.22"
            d="M6.4 16.4h19.2v4.8c0 1.5-1.3 2.8-2.8 2.8H9.2c-1.5 0-2.8-1.3-2.8-2.8v-4.8z"
          />
          <rect
            x="14.2"
            y="15.1"
            width="3.6"
            height="2.5"
            rx="0.8"
            fill="#0D8A73"
          />
        </g>
      )
    case 'layers':
      return (
        <g>
          <path
            fill="rgba(255,255,255,0.45)"
            d="M16 14.4 25.4 19.3c.5.3.5.9 0 1.2L16 25.4 6.6 20.5c-.5-.3-.5-.9 0-1.2L16 14.4z"
          />
          <path
            fill="rgba(255,255,255,0.72)"
            d="M16 10.7 25.4 15.6c.5.3.5.9 0 1.2L16 21.7 6.6 16.8c-.5-.3-.5-.9 0-1.2L16 10.7z"
          />
          <path
            fill="white"
            d="M16 7 25.4 11.9c.5.3.5.9 0 1.2L16 18 6.6 13.1c-.5-.3-.5-.9 0-1.2L16 7z"
          />
        </g>
      )
    case 'notes':
      return (
        <g>
          <path
            fill="white"
            stroke="#CBD5E6"
            strokeWidth="0.9"
            d="M9.6 5.8h8.1l5.7 5.7v13.1c0 1.2-1 2.2-2.2 2.2H9.6c-1.2 0-2.2-1-2.2-2.2V8c0-1.2 1-2.2 2.2-2.2z"
          />
          <path
            d="M17.5 5.9v3.9c0 1 .8 1.8 1.8 1.8h3.9z"
            fill="#DCE3F0"
          />
          <path
            d="M10.4 13.2h6.2M10.4 15.6h8.8"
            stroke="#94A3B8"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <rect
            x="6.2"
            y="17.8"
            width="19.6"
            height="6.4"
            rx="1.8"
            fill="#EF4444"
          />
          <text
            x="16"
            y="22.4"
            textAnchor="middle"
            fill="white"
            fontSize="4.7"
            fontWeight="800"
            fontFamily="var(--font-sans)"
            letterSpacing="0.35"
          >
            PDF
          </text>
        </g>
      )
    case 'mail':
      return (
        <g>
          <path
            fill="white"
            d="M14.8 7.5c-5.2 0-9 3.3-9 7.6 0 2.1 1 4 2.7 5.4l-.9 3.1 3.4-1.4c1.2.4 2.5.6 3.8.6 5.2 0 9-3.4 9-7.7s-3.8-7.6-9-7.6z"
          />
          <rect
            x="14.2"
            y="14.6"
            width="11.6"
            height="8.4"
            rx="1.9"
            fill="#E8FDF0"
            stroke="#15A843"
            strokeWidth="1.1"
          />
          <path
            d="M15.4 16.1 20 19.4l4.6-3.3"
            fill="none"
            stroke="#15A843"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )
    case 'settings':
      return (
        <g>
          <circle
            cx="16"
            cy="16"
            r="9.4"
            fill="none"
            stroke="white"
            strokeWidth="2.1"
            strokeDasharray="2.3 1.4"
          />
          <circle
            cx="16"
            cy="16"
            r="7.4"
            fill="rgba(45,52,66,0.42)"
            stroke="white"
            strokeWidth="1.5"
          />
          <path
            d="M16 8.8v5.5M16 16l4.8 3.2M16 16l-4.8 3.2"
            stroke="white"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <circle cx="16" cy="16" r="2.2" fill="white" />
        </g>
      )
    case 'launchpad': {
      const palette = [
        '#3B82F6',
        '#FF6B4A',
        '#14B8A6',
        '#8B5CF6',
        '#EF4444',
        '#22C55E',
        '#F59E0B',
        '#06B6D4',
        '#64748B',
      ]
      const coords = [7.8, 13.7, 19.6]
      return (
        <g>
          {coords.flatMap((y, row) =>
            coords.map((x, col) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="4.6"
                height="4.6"
                rx="1.35"
                fill={palette[row * 3 + col]}
              />
            )),
          )}
        </g>
      )
    }
    case 'trash':
      return (
        <g fill="white">
          <path d="M9.6 12h12.8l-1 11.4c-.1 1-.9 1.7-1.9 1.7h-7c-1 0-1.8-.7-1.9-1.7L9.6 12z" />
          <rect x="7.8" y="9.4" width="16.4" height="2.1" rx="1" />
          <path d="M13.2 9.4V8.3c0-.6.4-1 1-1h3.6c.6 0 1 .4 1 1v1.1z" />
        </g>
      )
    case 'close-windows':
      return (
        <g>
          <rect
            x="6.8"
            y="9.6"
            width="18.4"
            height="13.4"
            rx="2.8"
            fill="white"
            fillOpacity="0.93"
          />
          <path
            d="M12.8 13.5l6.4 5.6M19.2 13.5l-6.4 5.6"
            stroke="#566173"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      )
    case 'desktop':
      return (
        <g>
          <rect x="6" y="8" width="20" height="13.2" rx="2.5" fill="white" />
          <rect
            x="7.8"
            y="9.8"
            width="16.4"
            height="9.6"
            rx="1.3"
            fill="#1D5FD6"
            fillOpacity="0.32"
          />
          <path
            d="M11.4 24.4h9.2M16 21.2v3.2"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      )
    case 'search':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth="2.7"
          strokeLinecap="round"
        >
          <circle cx="14.2" cy="14.2" r="6" />
          <path d="M18.8 18.8 24.4 24.4" />
        </g>
      )
    case 'widgets':
      return (
        <g fill="white">
          <rect x="7.2" y="7.2" width="8" height="8" rx="2.3" />
          <rect x="16.8" y="7.2" width="8" height="8" rx="2.3" fillOpacity="0.78" />
          <rect x="7.2" y="16.8" width="8" height="8" rx="2.3" fillOpacity="0.78" />
          <rect x="16.8" y="16.8" width="8" height="8" rx="2.3" />
        </g>
      )
    case 'timer':
      return (
        <g
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="16" cy="17.2" r="7.4" />
          <path d="M13.6 7.2h4.8M16 17.2v-4.2M16 17.2l2.8 1.9" />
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
  const shadowBlur = Math.max(2, Math.round(size * 0.15))
  const isLightTile = kind === 'notes' || kind === 'launchpad'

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
          <linearGradient id={`${id}-face`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={g.from} />
            <stop offset="52%" stopColor={g.mid} />
            <stop offset="100%" stopColor={g.to} />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.3" cy="0.06" r="0.9">
            <stop
              offset="0%"
              stopColor={
                isLightTile ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.56)'
              }
            />
            <stop offset="55%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={
                isLightTile ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.78)'
              }
            />
            <stop
              offset="50%"
              stopColor={
                isLightTile ? 'rgba(148,163,184,0.35)' : 'rgba(255,255,255,0.12)'
              }
            />
            <stop
              offset="100%"
              stopColor={
                isLightTile ? 'rgba(100,116,139,0.42)' : 'rgba(0,0,0,0.28)'
              }
            />
          </linearGradient>
          <linearGradient id={`${id}-floor`} x1="0" y1="0.6" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop
              offset="100%"
              stopColor={
                isLightTile ? 'rgba(15,23,42,0.08)' : 'rgba(0,0,0,0.2)'
              }
            />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <path d={SQUIRCLE} />
          </clipPath>
          <filter id={`${id}-glyph`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow
              dx="0"
              dy="0.75"
              stdDeviation="0.65"
              floodColor="#0f172a"
              floodOpacity={isLightTile ? '0.16' : '0.26'}
            />
          </filter>
        </defs>
        <path d={SQUIRCLE} fill={`url(#${id}-face)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect width="32" height="32" fill={`url(#${id}-floor)`} />
          <rect width="32" height="32" fill={`url(#${id}-glow)`} />
        </g>
        <path
          d={SQUIRCLE}
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeWidth="0.75"
        />
        <g filter={`url(#${id}-glyph)`}>
          <Glyph kind={kind} />
        </g>
      </svg>
    </span>
  )
}
