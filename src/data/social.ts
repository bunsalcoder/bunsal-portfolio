import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
import { site } from './site'

export type SocialPlatformId = 'github' | 'linkedin' | 'email'

export type VerifiedSocialLink = {
  id: SocialPlatformId
  label: string
  href: string
  handle: string
  icon: IconDefinition
  /** When true, open in a new tab with noopener/noreferrer. */
  external: boolean
}

function trimHref(value: string): string {
  return value.trim()
}

function linkedInHandle(href: string): string {
  try {
    const pathname = new URL(href).pathname.replace(/\/+$/, '')
    const segment = pathname.split('/').filter(Boolean).pop()
    return segment || 'LinkedIn'
  } catch {
    return 'LinkedIn'
  }
}

/**
 * Displayable professional social links derived only from non-empty `site.social`
 * values. Empty placeholders are omitted so consumers never render blank hrefs.
 */
export const verifiedSocialLinks: VerifiedSocialLink[] = (
  [
    {
      id: 'github',
      label: 'GitHub',
      href: trimHref(site.social.github),
      handle: 'bunsalcoder',
      icon: faGithub,
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: trimHref(site.social.linkedin),
      handle: linkedInHandle(trimHref(site.social.linkedin)),
      icon: faLinkedin,
      external: true,
    },
    {
      id: 'email',
      label: 'Email',
      href: trimHref(site.social.email),
      handle: site.email,
      icon: faEnvelope,
      external: false,
    },
  ] satisfies VerifiedSocialLink[]
).filter((link) => link.href.length > 0)

/** Profile / Contact “Profiles” row — GitHub (+ LinkedIn when verified). */
export const verifiedProfileSocialLinks = verifiedSocialLinks.filter(
  (link) => link.id !== 'email',
)
