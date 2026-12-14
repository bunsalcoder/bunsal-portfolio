import { site } from '../../../data/site'
import { useWindowManager } from '../../../os/WindowManagerContext'

/** First stop for a recruiter. Projects, Resume, and Contact stay on the Dock and profile. */
const GREETING_ACTIONS = [
  { id: 'about', label: 'About Me', appId: 'about' as const },
  { id: 'experience', label: 'Experience', appId: 'experience' as const },
] as const

export default function DesktopGreeting() {
  const { openApp } = useWindowManager()

  return (
    <div className="os-desktop-greeting-stack os-layer-desktop-chrome pointer-events-none absolute">
      <div className="os-desktop-greeting-halo" aria-hidden />
      <div className="os-desktop-greeting" aria-label="Desktop greeting">
        <div className="os-desktop-greeting-copy">
          <h1 className="os-desktop-greeting-title text-balance text-text-primary">
            Hello, I&apos;m {site.name}.
          </h1>
          <p className="os-desktop-greeting-role text-accent-primary">
            {site.role}
          </p>
          <p className="os-desktop-greeting-desc text-pretty text-text-secondary">
            {site.tagline}
          </p>
          <p className="os-desktop-greeting-meta text-pretty text-text-muted">
            {site.location} · {site.availability}
          </p>
          <div
            className="os-desktop-greeting-actions pointer-events-auto"
            aria-label="Explore portfolio"
          >
            {GREETING_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                className={`os-desktop-greeting-action${
                  action.id === 'about'
                    ? ' os-desktop-greeting-action--primary'
                    : ''
                }`}
                onClick={() => openApp(action.appId)}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
