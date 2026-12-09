import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBriefcase,
  faCode,
  faCubes,
  faGamepad,
  faGlobe,
  faLayerGroup,
  faLightbulb,
  faServer,
  faUser,
  faBookOpen,
} from '@fortawesome/free-solid-svg-icons'
import { skillCategories } from './skills'

export type AboutSectionId =
  | 'overview'
  | 'profile'
  | 'journey'
  | 'expertise'
  | 'interests'

export const aboutNav: {
  id: AboutSectionId
  label: string
  shortLabel: string
  icon: IconDefinition
}[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: faGlobe },
  {
    id: 'profile',
    label: 'Professional Profile',
    shortLabel: 'Profile',
    icon: faUser,
  },
  {
    id: 'journey',
    label: 'Career Journey',
    shortLabel: 'Career',
    icon: faBriefcase,
  },
  {
    id: 'expertise',
    label: 'Technical Expertise',
    shortLabel: 'Skills',
    icon: faLayerGroup,
  },
  {
    id: 'interests',
    label: 'Interests & Approach',
    shortLabel: 'Approach',
    icon: faLightbulb,
  },
]

export const aboutEyebrow = 'ABOUT ME'

export const aboutHeading = 'Full-stack developer shipping reliable web products.'

export const aboutIntro =
  "I'm Bunsal — a full-stack developer based in Phnom Penh. I work across backend services and product UI, from Spring Boot and Node.js APIs to React and Vue interfaces, with practical experience in realtime features, scheduled jobs, and production support."

export const aboutApproach =
  'I clarify constraints and failure modes first, shape readable architecture, then ship in maintainable slices. Clean interfaces, thoughtful UX, and code that holds up in production matter more than flashy demos.'

export const aboutPhilosophy =
  'Prefer clear ownership over clever abstractions. Document the decisions that matter, test the paths that protect users and money flows, and leave the next engineer — including future me — a system they can extend without guesswork.'

export const aboutBio = [
  'My day-to-day work spans the stack: Java and Spring Boot services, Node.js and Express APIs, Laravel platforms, and frontend applications in React, Next.js, Vue, and Nuxt with TypeScript where it helps the team move safely.',
  'Recent product work includes entertainment mini-apps and WebSocket multiplayer gameplay, charity and fundraising flows with scheduled background jobs, e-commerce product and transaction workflows, and payment or third-party integrations on full-stack releases.',
  'Alongside client work, I build public learning platforms for algorithms, Linux, Docker, and Git — structured handbooks, labs, and static sites that stay deployable and easy to browse.',
] as const

/**
 * Compact highlights derived from existing portfolio data only.
 * Avoid unverifiable tenure slogans — Experience already shows the real span.
 */
export const aboutHighlights = [
  { id: 'roles', value: '4', label: 'Professional roles' },
  { id: 'apps', value: '4', label: 'Public learning apps' },
  { id: 'edu', value: '2', label: 'CS credentials' },
] as const

const skillsById = Object.fromEntries(
  skillCategories.map((category) => [category.id, category.skills]),
) as Record<string, string[]>

/** Expertise groups remapped from verified skill data — no proficiency claims. */
export const aboutExpertise: {
  id: string
  title: string
  skills: string[]
}[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    skills: skillsById.frontend ?? [],
  },
  {
    id: 'backend',
    title: 'Backend',
    skills: skillsById.backend ?? [],
  },
  {
    id: 'languages',
    title: 'Languages',
    skills: ['TypeScript', 'JavaScript', 'Java', 'PHP', 'Python'],
  },
  {
    id: 'databases',
    title: 'Databases',
    skills: skillsById.database ?? [],
  },
  {
    id: 'infra',
    title: 'Infrastructure & DevOps',
    skills: ['Docker', 'AWS', 'Azure', 'GitLab CI', 'Jenkins', 'Git'],
  },
  {
    id: 'testing',
    title: 'Testing & Tools',
    skills: ['Jest', 'Vitest', 'Postman', 'Jira', 'Git'],
  },
]

export const aboutInterests: {
  id: string
  label: string
  icon: IconDefinition
}[] = [
  { id: 'realtime', label: 'Realtime multiplayer systems', icon: faServer },
  { id: 'learning', label: 'Developer learning platforms', icon: faBookOpen },
  { id: 'games', label: 'Interactive mini-apps & games', icon: faGamepad },
  { id: 'web', label: 'Modern web architecture', icon: faCode },
  { id: 'containers', label: 'Containers & delivery workflows', icon: faCubes },
  { id: 'platforms', label: 'Product platforms & admin tools', icon: faLayerGroup },
]

export const aboutLanguages = 'Khmer, English'
