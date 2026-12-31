export const contactSubtitle =
  'Open to full-stack roles and conversations about web applications, APIs, and product interfaces.'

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
