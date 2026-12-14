import { publicUrl } from '../os/publicUrl'

export type ExperienceLogo = {
  /** Local public path — never a remote URL at runtime */
  src: string
  /** Accessible description of the company mark */
  alt: string
}

export type ExperienceItem = {
  id: string
  company: string
  /** Compact label for navigation chips */
  companyShort: string
  /**
   * Optional verified local company logo. When omitted or when the image
   * fails to load, the Experience UI falls back to `companyInitials`.
   */
  logo?: ExperienceLogo
  position: string
  period: string
  /** Inclusive start month as YYYY-MM for duration math */
  startMonth: string
  /** Inclusive end month as YYYY-MM, or null when current */
  endMonth: string | null
  /** Only set when verified from existing portfolio data */
  employmentType?: string
  description: string
  /** Day-to-day responsibilities and technical work */
  highlights: string[]
  /**
   * Distinct accomplishments verified from the CV / role records.
   * No fabricated metrics, team sizes, or unverified outcomes.
   */
  achievements: string[]
  technologies: string[]
}

export const experienceEyebrow = 'CAREER HISTORY'

export const experienceHeading = 'Experience'

export const experienceSubtitle =
  'Full-stack roles across web applications, APIs, realtime features, and business systems.'

export const experience: ExperienceItem[] = [
  {
    id: 'metathought',
    company: 'Metathought Technology',
    companyShort: 'Metathought',
    logo: {
      src: publicUrl('/experience/metathought.png'),
      alt: 'Metathought Technology logo',
    },
    position: 'Full-Stack Engineer',
    period: 'Jul 2025 — Present',
    startMonth: '2025-07',
    endMonth: null,
    description:
      'Full-stack work on entertainment mini-apps — Pop Star, Bubble Shooter, Blackjack, Slot Town, and 4096 — plus fundraising tools and e-commerce workflows, using Spring Boot, React, Vue, and WebSocket.',
    highlights: [
      'Build full-stack features for entertainment, fundraising, and e-commerce products with Java, Spring Boot, React, and Vue',
      'Design and maintain backend APIs, business logic, and third-party integrations',
      'Build responsive interfaces and reusable frontend components',
      'Implement realtime multiplayer gameplay with WebSocket',
      'Develop charity and fundraising flows, including scheduled jobs with XXL-Job',
      'Support production releases for those products',
    ],
    achievements: [
      'Developed a multiplayer entertainment mini-games platform — Pop Star, Bubble Shooter, Blackjack, Slot Town, and 4096 — with WebSocket realtime communication',
      'Built charity and fundraising management features backed by XXL-Job scheduled and background tasks',
      'Implemented e-commerce product management and transaction workflows with backend APIs and third-party integrations',
    ],
    technologies: [
      'Java',
      'Spring Boot',
      'React',
      'Vue',
      'WebSocket',
      'XXL-Job',
      'REST API',
      'MySQL',
    ],
  },
  {
    id: 'infinity',
    company: 'Infinity Information & App Dev',
    companyShort: 'Infinity',
    logo: {
      src: publicUrl('/experience/infinity.png'),
      alt: 'Infinity Information & App Dev logo',
    },
    position: 'Full-Stack Developer',
    period: 'Dec 2023 — Jun 2025',
    startMonth: '2023-12',
    endMonth: '2025-06',
    description:
      'Full-stack applications with Laravel, Node.js, React, Next.js, Vue, and Nuxt — including payment integrations, reusable UI, tests, and production support.',
    highlights: [
      'Delivered full-stack features with Laravel, Node.js, React, Next.js, Vue, and Nuxt',
      'Designed and maintained backend APIs, services, and third-party integrations, including payments',
      'Built reusable frontend components and responsive, cross-browser interfaces',
      'Wrote and maintained Jest and TypeScript unit tests',
      'Supported deployments, releases, and production maintenance',
      'Joined code reviews and feature planning with the rest of the team',
    ],
    achievements: [
      'Integrated payment systems and third-party APIs into full-stack product releases',
      'Built reusable frontend components for React, Next.js, Vue, and Nuxt clients',
      'Maintained Jest and TypeScript unit tests while supporting releases and production fixes',
    ],
    technologies: [
      'Laravel',
      'Node.js',
      'React',
      'Next.js',
      'Vue',
      'Nuxt',
      'TypeScript',
      'Jest',
    ],
  },
  {
    id: 'ltlabs',
    company: 'LTlabs',
    companyShort: 'LTlabs',
    logo: {
      src: publicUrl('/experience/ltlabs.png'),
      alt: 'LTlabs logo',
    },
    position: 'Junior Software Engineer',
    period: 'May 2022 — Dec 2023',
    startMonth: '2022-05',
    endMonth: '2023-12',
    description:
      'Node.js and Express services with React interfaces — authenticated REST APIs, MySQL access with Knex.js, and delivery tracked in Git and Jira.',
    highlights: [
      'Developed server-side applications and REST APIs with Node.js and Express',
      'Built responsive React interfaces and integrated them with those services',
      'Designed MySQL data access with Knex.js',
      'Implemented authentication and authorization on documented REST APIs',
      'Checked APIs with Postman and Insomnia, and tracked work in Git and Jira',
    ],
    achievements: [
      'Delivered authenticated, documented REST APIs for client integration',
      'Implemented MySQL data modeling and queries with Knex.js for Express services',
      'Built responsive React interfaces wired to those backend services',
    ],
    technologies: [
      'Node.js',
      'Express',
      'React',
      'MySQL',
      'Knex.js',
      'REST API',
      'Git',
      'Jira',
    ],
  },
  {
    id: 'mango-byte',
    company: 'Mango Byte',
    companyShort: 'Mango Byte',
    logo: {
      src: publicUrl('/experience/mango-byte.png'),
      alt: 'Mango Byte logo',
    },
    position: 'Full Stack Web Development Intern',
    period: 'Jan 2022 — May 2022',
    startMonth: '2022-01',
    endMonth: '2022-05',
    employmentType: 'Internship',
    description:
      'Internship work on web applications with Laravel, Nest.js, and Nuxt.js, alongside designers and product partners.',
    highlights: [
      'Contributed web application features with Laravel, Nest.js, Nuxt.js, Vuex, Vuetify, and Tailwind CSS',
      'Implemented responsive layouts and cross-browser compatibility',
      'Participated in code reviews with designers, product managers, and other developers',
    ],
    achievements: [
      'Contributed full-stack internship features across Laravel, Nest.js, and Nuxt.js',
      'Implemented responsive, cross-browser UI alongside design and product partners',
    ],
    technologies: [
      'Laravel',
      'Nest.js',
      'Nuxt.js',
      'Vuex',
      'Vuetify',
      'Tailwind CSS',
    ],
  },
]

/** Two-letter mark for company placeholders when no logo asset exists. */
export function companyInitials(company: string): string {
  const parts = company
    .replace(/&/g, ' ')
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function monthIndex(yyyyMm: string): number {
  const [y, m] = yyyyMm.split('-').map(Number)
  return y * 12 + (m - 1)
}

function currentMonthIndex(now = new Date()): number {
  return now.getFullYear() * 12 + now.getMonth()
}

/**
 * Total professional span from the earliest verified start month through
 * the latest verified end (or today when a role is current).
 */
export function formatTotalExperience(
  items: ExperienceItem[],
  now = new Date(),
): string | null {
  if (items.length === 0) return null

  let earliest = Infinity
  let latest = -Infinity
  const today = currentMonthIndex(now)

  for (const item of items) {
    const start = monthIndex(item.startMonth)
    const end = item.endMonth ? monthIndex(item.endMonth) : today
    earliest = Math.min(earliest, start)
    latest = Math.max(latest, end)
  }

  if (!Number.isFinite(earliest) || !Number.isFinite(latest) || latest < earliest) {
    return null
  }

  const totalMonths = latest - earliest + 1
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12

  if (years === 0) {
    return months === 1 ? '1 month' : `${months} months`
  }
  if (months === 0) {
    return years === 1 ? '1 year' : `${years} years`
  }
  const yearLabel = years === 1 ? '1 year' : `${years} years`
  const monthLabel = months === 1 ? '1 month' : `${months} months`
  return `${yearLabel} ${monthLabel}`
}

export function isCurrentRole(item: ExperienceItem): boolean {
  return item.endMonth === null
}

/** Calendar years touched by verified employment periods (newest first). */
export function experienceYears(
  items: ExperienceItem[],
  now = new Date(),
): number[] {
  const years = new Set<number>()
  const todayYear = now.getFullYear()

  for (const item of items) {
    const startY = Number(item.startMonth.slice(0, 4))
    const endY = item.endMonth
      ? Number(item.endMonth.slice(0, 4))
      : todayYear
    for (let y = startY; y <= endY; y += 1) {
      years.add(y)
    }
  }

  return [...years].sort((a, b) => b - a)
}

export function roleTouchesYear(
  item: ExperienceItem,
  year: number,
  now = new Date(),
): boolean {
  const startY = Number(item.startMonth.slice(0, 4))
  const endY = item.endMonth
    ? Number(item.endMonth.slice(0, 4))
    : now.getFullYear()
  return year >= startY && year <= endY
}
