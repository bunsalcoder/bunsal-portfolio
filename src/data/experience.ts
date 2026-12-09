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
  'My professional journey and engineering contributions.'

export const experience: ExperienceItem[] = [
  {
    id: 'metathought',
    company: 'Metathought Technology',
    companyShort: 'Metathought',
    logo: {
      src: '/experience/metathought.png',
      alt: 'Metathought Technology logo',
    },
    position: 'Full-Stack Engineer',
    period: 'Jul 2025 — Present',
    startMonth: '2025-07',
    endMonth: null,
    description:
      'Building scalable full-stack applications across Spring Boot, React, and Vue — including entertainment mini-apps, real-time multiplayer features, fundraising systems, and e-commerce flows.',
    highlights: [
      'Deliver full-stack features with Java Spring Boot, React.js, and Vue.js',
      'Design and maintain backend APIs, business logic, and third-party integrations',
      'Build responsive interfaces and reusable frontend components across devices',
      'Implement interactive mini-games and real-time multiplayer gameplay with WebSocket',
      'Develop charity, fundraising, and entertainment product flows',
      'Run scheduled and background jobs with XXL-Job and support production releases',
    ],
    achievements: [
      'Delivered a multiplayer entertainment mini-games platform — including Pop Star, Bubble Shooter, Blackjack, Slot Town, and 4096 — with WebSocket real-time communication',
      'Built charity and fundraising management features backed by XXL-Job scheduled and background tasks',
      'Implemented e-commerce product management and transaction workflows with backend API and third-party integrations',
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
      src: '/experience/infinity.png',
      alt: 'Infinity Information & App Dev logo',
    },
    position: 'Full-Stack Developer',
    period: 'Dec 2023 — Jun 2025',
    startMonth: '2023-12',
    endMonth: '2025-06',
    description:
      'Developed modern full-stack products with Laravel, Node.js, React, Next.js, Vue, and Nuxt — from APIs and payments to reusable UI modules and production releases.',
    highlights: [
      'Deliver full-stack applications with Laravel, Node.js, React, Next.js, Vue, and Nuxt',
      'Design and maintain scalable backend APIs, services, and third-party integrations',
      'Integrate payment systems and external platforms into product workflows',
      'Partner with UI/UX teams on responsive, cross-browser interfaces and reusable components',
      'Write unit tests with Jest and TypeScript and support deployments and production maintenance',
    ],
    achievements: [
      'Integrated payment systems and third-party APIs into full-stack product releases',
      'Built reusable frontend components spanning React, Next.js, Vue, and Nuxt for responsive, cross-browser clients',
      'Maintained Jest and TypeScript unit tests while supporting deployment, release, and production maintenance cycles',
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
      src: '/experience/ltlabs.png',
      alt: 'LTlabs logo',
    },
    position: 'Junior Software Engineer',
    period: 'May 2022 — Dec 2023',
    startMonth: '2022-05',
    endMonth: '2023-12',
    description:
      'Built and maintained Node.js/Express services and React interfaces, with a focus on clean APIs, MySQL data modeling, and collaborative Agile delivery.',
    highlights: [
      'Develop Node.js and Express server-side applications and REST APIs',
      'Build responsive React interfaces and integrate them with backend services',
      'Design and manage MySQL data access with Knex.js',
      'Implement authentication and authorization for documented REST APIs',
      'Coordinate delivery with Git and Jira; verify APIs with Postman and Insomnia',
    ],
    achievements: [
      'Delivered authenticated REST APIs with documentation for client integration',
      'Implemented MySQL data modeling and queries with Knex.js for Express services',
      'Shipped responsive React UIs wired to backend services in Agile delivery cycles',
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
      src: '/experience/mango-byte.png',
      alt: 'Mango Byte logo',
    },
    position: 'Full Stack Web Development Intern',
    period: 'Jan 2022 — May 2022',
    startMonth: '2022-01',
    endMonth: '2022-05',
    employmentType: 'Internship',
    description:
      'Contributed to web applications using Laravel, Nest.js, and Nuxt.js, collaborating with designers and product teams on responsive, cross-browser experiences.',
    highlights: [
      'Develop web application features with Laravel, Nest.js, Nuxt.js, Vuex, Vuetify, and Tailwind CSS',
      'Collaborate with designers, product managers, and developers on product delivery',
      'Implement responsive layouts and cross-browser compatibility',
      'Participate in code reviews and incorporate team feedback',
    ],
    achievements: [
      'Contributed full-stack internship features across Laravel, Nest.js, and Nuxt.js',
      'Delivered responsive, cross-browser UI work alongside design and product partners',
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
