import { verifiedProfileSocialLinks, type VerifiedSocialLink } from './social'

export const contactEyebrow = "LET'S CONNECT"

export const contactHeading = 'Get in Touch'

export const contactSubtitle =
  'Open to full-stack roles and conversations about web applications, APIs, and product interfaces.'

export const contactInvitation =
  'Email or send a short message with context and timeline. I reply when I can give a thoughtful answer — usually within a few business days.'

/** Short title shown in the Contact profile (matches desktop profile widget). */
export const contactTitle = 'Full-Stack Developer'

export type ContactSocialLink = VerifiedSocialLink

/**
 * Contact Profiles list — same verified destinations as the desktop profile widget.
 * LinkedIn appears only after `site.social.linkedin` is set to a real URL.
 * Facebook / other networks are omitted (no verified project URLs).
 */
export const contactSocialLinks: ContactSocialLink[] = verifiedProfileSocialLinks

export const contactFormLimits = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 3, max: 120 },
  message: { min: 20, max: 2000 },
} as const

export const contactPlaceholders = {
  name: 'Your full name',
  email: 'you@company.com',
  subject: 'What is this about?',
  message: 'Share a bit of context, timeline, or what you are looking for…',
} as const
