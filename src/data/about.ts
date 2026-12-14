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

export const aboutHeading = 'Full-stack developer building practical web applications.'

export const aboutIntro =
  "I'm Bunsal, a full-stack developer in Phnom Penh. I work on backend services and the interfaces in front of them — web applications, realtime features, and business systems such as fundraising, e-commerce, and entertainment apps."

export const aboutApproach =
  'I try to understand the constraint before writing much code: what the feature must do, what happens when it fails, and how someone else will change it later. I then ship in small slices, with clear boundaries and tests on the paths that matter.'

export const aboutPhilosophy =
  'I prefer clear ownership over clever abstractions. I write down the decisions that affect how a system fits together, and I try to leave code the next engineer can extend without guessing.'

export const aboutBio = [
  'Day to day I work across the stack: Java and Spring Boot services, Node.js and Express APIs, Laravel applications, and frontend work in React, Next.js, Vue, and Nuxt. I use TypeScript on the codebases that already use it.',
  'Recent work includes entertainment mini-apps with WebSocket multiplayer, charity and fundraising flows with scheduled jobs, and e-commerce product and transaction workflows. Earlier roles included payment and third-party integrations, authenticated REST APIs, and MySQL data access.',
  'I also publish public learning sites for algorithms, Linux, Docker, and Git — handbooks and labs with source and a live page.',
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
    title: 'Frontend Development',
    skills: skillsById.frontend ?? [],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    skills: skillsById.backend ?? [],
  },
  {
    id: 'languages',
    title: 'Programming Languages',
    skills: ['TypeScript', 'JavaScript', 'Java', 'PHP', 'Python'],
  },
  {
    id: 'databases',
    title: 'Databases',
    skills: skillsById.database ?? [],
  },
  {
    id: 'infra',
    title: 'DevOps & Infrastructure',
    skills: ['Docker', 'AWS', 'Azure', 'GitLab CI', 'Jenkins'],
  },
  {
    id: 'testing',
    title: 'Testing & Engineering Tools',
    skills: ['Jest', 'Vitest', 'Postman', 'Jira', 'Git'],
  },
]

export const aboutInterests: {
  id: string
  label: string
  icon: IconDefinition
}[] = [
  { id: 'realtime', label: 'Realtime multiplayer and live features', icon: faServer },
  { id: 'learning', label: 'Public learning platforms', icon: faBookOpen },
  { id: 'games', label: 'Interactive mini-apps and games', icon: faGamepad },
  { id: 'web', label: 'APIs paired with product interfaces', icon: faCode },
  { id: 'containers', label: 'Containers and delivery workflows', icon: faCubes },
  { id: 'platforms', label: 'Business systems and admin workflows', icon: faLayerGroup },
]

export const aboutLanguages = 'Khmer, English'
