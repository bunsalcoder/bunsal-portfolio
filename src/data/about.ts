import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBriefcase,
  faBrain,
  faCode,
  faFlask,
  faGamepad,
  faGlobe,
  faLayerGroup,
  faLightbulb,
  faMicrochip,
  faPlane,
  faUser,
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
    label: 'Personal Interests',
    shortLabel: 'Interests',
    icon: faLightbulb,
  },
]

export const aboutEyebrow = 'ABOUT ME'

export const aboutHeading = 'Building meaningful digital experiences.'

export const aboutIntro =
  'Full-stack developer based in Phnom Penh, focused on shipping reliable web products — from responsive interfaces to APIs, realtime features, and production support.'

export const aboutApproach =
  'I start by clarifying constraints and failure modes, shape readable architecture, then ship in maintainable slices. Clean interfaces, thoughtful UX, and code that holds up in production matter more than flashy demos.'

export const aboutBio = [
  'I work across the stack — Spring Boot, Laravel, Node.js, React, Next.js, Vue, and Nuxt — building scalable web applications, entertainment mini-apps, realtime multiplayer features, e-commerce flows, and fundraising systems.',
  'On the frontend I care about responsive product UI and clear interaction design. On the backend I focus on solid APIs, business logic, scheduled jobs, and integrations that stay understandable as systems grow.',
  'I collaborate closely with design and product partners, write tests where they protect critical paths, and keep learning so the architecture and tooling stay practical for the team shipping next.',
] as const

/** Compact highlights derived from existing portfolio data only. */
export const aboutHighlights = [
  { id: 'years', value: '4+', label: 'Years shipping' },
  { id: 'roles', value: '4', label: 'Professional roles' },
  { id: 'apps', value: '4', label: 'Public learning apps' },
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
    title: 'Infrastructure and DevOps',
    skills: ['Docker', 'AWS', 'Azure', 'GitLab CI', 'Jenkins', 'Git'],
  },
  {
    id: 'testing',
    title: 'Testing and Tools',
    skills: ['Jest', 'Postman', 'Jira', 'TypeScript', 'Git'],
  },
]

export const aboutInterests: {
  id: string
  label: string
  icon: IconDefinition
}[] = [
  { id: 'web', label: 'Web Development', icon: faCode },
  { id: 'games', label: 'Game Development', icon: faGamepad },
  { id: 'ai', label: 'AI & Machine Learning', icon: faBrain },
  { id: 'tech', label: 'Technology', icon: faMicrochip },
  { id: 'science', label: 'Science', icon: faFlask },
  { id: 'travel', label: 'Travel', icon: faPlane },
]

export const aboutLanguages = 'Khmer, English'

export const aboutExperienceYears = '4+ Years'
