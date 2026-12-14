import { faCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import profileDark from '../../../assets/profile.jpg'
import profileLight from '../../../assets/profile-light.jpg'
import { site } from '../../../data/site'
import { verifiedSocialLinks } from '../../../data/social'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'

/** Profile focuses on reach-out; Projects/Resume remain on Dock and desktop shortcuts. */
const PROFILE_SHORTCUTS: { id: string; label: string; appId: AppId }[] = [
  { id: 'contact', label: 'Get in touch', appId: 'contact' },
]

export default function ProfileWidget() {
  const { openApp } = useWindowManager()

  return (
    <aside className="glass-widget os-widget os-widget--profile flex w-full flex-col items-center rounded-[var(--radius-lg)] p-3.5 text-center">
      <button
        type="button"
        onClick={() => openApp('about')}
        className="relative rounded-full transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        aria-label="Open About Me"
      >
        <div className="mx-auto aspect-square w-[4.5rem] overflow-hidden rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-2)] p-[2px] shadow-sm">
          <div className="relative h-full w-full overflow-hidden rounded-full bg-[var(--surface-primary)]">
            <img
              src={profileDark}
              alt={`${site.name} — profile`}
              className="profile-photo absolute inset-0 hidden h-full w-full object-cover object-[48%_14%] dark:block"
            />
            <img
              src={profileLight}
              alt=""
              aria-hidden
              className="profile-photo absolute inset-0 block h-full w-full object-cover object-[48%_14%] dark:hidden"
            />
          </div>
        </div>
      </button>

      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        <h2 className="type-window text-text-primary">{site.name}</h2>
        <span
          aria-label="Verified"
          className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[7px] text-[var(--accent-fg)]"
        >
          <FontAwesomeIcon icon={faCheck} />
        </span>
      </div>
      <p className="type-label mt-0.5 text-text-muted">{site.role}</p>

      <div className="mt-3 flex items-center justify-center gap-1.5">
        {verifiedSocialLinks.map((s) => (
          <a
            key={s.id}
            href={s.href}
            target={s.external ? '_blank' : undefined}
            rel={s.external ? 'noopener noreferrer' : undefined}
            aria-label={s.label}
            title={s.label}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-text-muted transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:bg-[color-mix(in_srgb,var(--text)_12%,transparent)] hover:text-text-primary"
          >
            <FontAwesomeIcon icon={s.icon} className="text-[13px]" />
          </a>
        ))}
      </div>

      <div
        className="os-profile-shortcuts"
        aria-label="Portfolio shortcuts"
      >
        {PROFILE_SHORTCUTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="os-profile-shortcut"
            onClick={() => openApp(item.appId)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </aside>
  )
}
