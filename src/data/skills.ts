import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faAws,
  faCss3Alt,
  faDocker,
  faGitAlt,
  faGithub,
  faGitlab,
  faHtml5,
  faJava,
  faJenkins,
  faJira,
  faJs,
  faLaravel,
  faMicrosoft,
  faNodeJs,
  faPhp,
  faPython,
  faReact,
  faVuejs,
} from '@fortawesome/free-brands-svg-icons'
import {
  faBox,
  faCode,
  faCubes,
  faDatabase,
  faLeaf,
  faMobileScreen,
  faServer,
  faTerminal,
  faVial,
  faWrench,
} from '@fortawesome/free-solid-svg-icons'
import { experience } from './experience'
import { projects } from './projects'

export type TechCategoryId =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'databases'
  | 'infra'
  | 'testing'
  | 'tools'

export type TechCategory = {
  id: TechCategoryId
  title: string
  /** Compact label for filter chips */
  shortTitle: string
  description: string
}

export type Technology = {
  id: string
  name: string
  category: TechCategoryId
  /** Short factual blurb — no proficiency or tenure claims */
  description: string
  icon: IconDefinition
  /** Brand-adjacent accent for icon wells only (not a separate theme palette) */
  tone: string
  /** Alternate labels used in experience/project data for matching */
  aliases?: string[]
}

/** Legacy category shape consumed by About Me expertise chips. */
export type SkillCategory = {
  id: string
  title: string
  lens: string
  skills: string[]
}

export type FeaturedSkill = {
  id: string
  name: string
  detail: string
  icon: IconDefinition
  tone: string
}

export const skillsEyebrow = 'TECHNICAL EXPERTISE'

export const skillsHeading = 'Tech Stack'

export const skillsSubtitle =
  'Core full-stack technologies first, then supporting tools used across product and learning work. No proficiency scores — only verified stack items.'

export const skillsCoreHeading = 'Core stack'

export const skillsCoreDescription =
  'Primary technologies I use most often for APIs, product UI, data, and delivery.'

export const techCategories: TechCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    shortTitle: 'Languages',
    description: 'Core languages used across product and platform work.',
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    shortTitle: 'Frontend',
    description: 'Interfaces, design systems, and client application stacks.',
  },
  {
    id: 'backend',
    title: 'Backend Development',
    shortTitle: 'Backend',
    description: 'APIs, services, jobs, and realtime application logic.',
  },
  {
    id: 'mobile',
    title: 'Mobile Development',
    shortTitle: 'Mobile',
    description: 'Cross-platform mobile application tooling.',
  },
  {
    id: 'databases',
    title: 'Databases',
    shortTitle: 'Databases',
    description: 'Relational and document stores plus data access layers.',
  },
  {
    id: 'infra',
    title: 'Infrastructure & DevOps',
    shortTitle: 'Infra & DevOps',
    description: 'Containers, cloud targets, CI, and delivery tooling.',
  },
  {
    id: 'testing',
    title: 'Testing & Quality',
    shortTitle: 'Testing',
    description: 'Unit tests, API checks, and quality workflow tools.',
  },
  {
    id: 'tools',
    title: 'Tools & Workflow',
    shortTitle: 'Tools',
    description: 'Version control and day-to-day engineering workflow.',
  },
]

/**
 * Verified technologies only — sourced from skills, experience, projects,
 * and about expertise data. No proficiency scores or invented tenure.
 */
export const technologies: Technology[] = [
  // Languages
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'languages',
    description: 'Typed JavaScript for application and service code.',
    icon: faJs,
    tone: '#3178C6',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'languages',
    description: 'Language foundation for web and learning products.',
    icon: faJs,
    tone: '#F7DF1E',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'languages',
    description: 'Backend services and Spring Boot application logic.',
    icon: faJava,
    tone: '#ED8B00',
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'languages',
    description: 'Server-side language used with Laravel platforms.',
    icon: faPhp,
    tone: '#777BB4',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    description: 'Scripting and tooling around learning platforms.',
    icon: faPython,
    tone: '#3776AB',
  },

  // Frontend
  {
    id: 'react',
    name: 'React',
    category: 'frontend',
    description: 'Component-driven product UI and interactive clients.',
    icon: faReact,
    tone: '#61DAFB',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frontend',
    description: 'React app platform for product and learning sites.',
    icon: faReact,
    tone: '#A78BFF',
    aliases: ['Next'],
  },
  {
    id: 'vue',
    name: 'Vue',
    category: 'frontend',
    description: 'Progressive framework for SPA and product interfaces.',
    icon: faVuejs,
    tone: '#42B883',
    aliases: ['Vue.js'],
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    category: 'frontend',
    description: 'Vue framework for SSR and application shells.',
    icon: faVuejs,
    tone: '#00DC82',
    aliases: ['Nuxt.js'],
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'frontend',
    description: 'Utility-first styling for responsive product UI.',
    icon: faCss3Alt,
    tone: '#38BDF8',
  },
  {
    id: 'mui',
    name: 'MUI',
    category: 'frontend',
    description: 'React component library for admin and product surfaces.',
    icon: faCubes,
    tone: '#007FFF',
    aliases: ['Material UI', 'Material-UI'],
  },
  {
    id: 'vuetify',
    name: 'Vuetify',
    category: 'frontend',
    description: 'Vue material components used in product interfaces.',
    icon: faVuejs,
    tone: '#1867C0',
  },
  {
    id: 'vuex',
    name: 'Vuex',
    category: 'frontend',
    description: 'State management for Vue application flows.',
    icon: faVuejs,
    tone: '#42B883',
  },
  {
    id: 'shadcn',
    name: 'shadcn/ui',
    category: 'frontend',
    description: 'Accessible UI primitives layered on Tailwind.',
    icon: faCubes,
    tone: '#A5B0C5',
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'frontend',
    description: 'Frontend tooling and builds for React applications.',
    icon: faWrench,
    tone: '#646CFF',
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'frontend',
    description: 'Document structure for static learning sites.',
    icon: faHtml5,
    tone: '#E34F26',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'frontend',
    description: 'Layout and visual styling for web interfaces.',
    icon: faCss3Alt,
    tone: '#1572B6',
  },

  // Backend
  {
    id: 'spring-boot',
    name: 'Spring Boot',
    category: 'backend',
    description: 'Java APIs, business logic, and service backends.',
    icon: faLeaf,
    tone: '#6DB33F',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'backend',
    description: 'JavaScript runtime for APIs and full-stack services.',
    icon: faNodeJs,
    tone: '#68A063',
    aliases: ['Node'],
  },
  {
    id: 'nestjs',
    name: 'Nest.js',
    category: 'backend',
    description: 'Structured Node services and modular API backends.',
    icon: faServer,
    tone: '#E0234E',
    aliases: ['NestJS', 'Nest'],
  },
  {
    id: 'express',
    name: 'Express',
    category: 'backend',
    description: 'Lightweight Node HTTP APIs and service layers.',
    icon: faServer,
    tone: '#68A063',
    aliases: ['Express.js'],
  },
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'backend',
    description: 'PHP application framework for product platforms.',
    icon: faLaravel,
    tone: '#FF2D20',
  },
  {
    id: 'websocket',
    name: 'WebSocket',
    category: 'backend',
    description: 'Realtime channels for multiplayer and live features.',
    icon: faServer,
    tone: '#4D8DFF',
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'backend',
    description: 'HTTP APIs with auth, documentation, and integrations.',
    icon: faCode,
    tone: '#9270F5',
    aliases: ['REST'],
  },
  {
    id: 'xxl-job',
    name: 'XXL-Job',
    category: 'backend',
    description: 'Scheduled jobs and background task orchestration.',
    icon: faServer,
    tone: '#77849C',
  },

  // Mobile
  {
    id: 'react-native',
    name: 'React Native',
    category: 'mobile',
    description: 'Cross-platform mobile interfaces with React.',
    icon: faMobileScreen,
    tone: '#61DAFB',
  },

  // Databases
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'databases',
    description: 'Relational storage for product and service data.',
    icon: faDatabase,
    tone: '#4479A1',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'databases',
    description: 'Relational database for structured application data.',
    icon: faDatabase,
    tone: '#336791',
    aliases: ['Postgres'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'databases',
    description: 'Document store for flexible application data.',
    icon: faDatabase,
    tone: '#47A248',
  },
  {
    id: 'knex',
    name: 'Knex',
    category: 'databases',
    description: 'SQL query builder used with Node services.',
    icon: faDatabase,
    tone: '#E16426',
    aliases: ['Knex.js'],
  },
  {
    id: 'sequelize',
    name: 'Sequelize',
    category: 'databases',
    description: 'Node ORM for relational data access.',
    icon: faDatabase,
    tone: '#52B0E7',
  },
  {
    id: 'typeorm',
    name: 'TypeORM',
    category: 'databases',
    description: 'TypeScript ORM for structured persistence.',
    icon: faDatabase,
    tone: '#FE0902',
  },

  // Infrastructure & DevOps
  {
    id: 'docker',
    name: 'Docker',
    category: 'infra',
    description: 'Containers for local labs, services, and delivery.',
    icon: faDocker,
    tone: '#2496ED',
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'infra',
    description: 'Cloud target used across deployment workflows.',
    icon: faAws,
    tone: '#FF9900',
  },
  {
    id: 'azure',
    name: 'Azure',
    category: 'infra',
    description: 'Cloud platform used for hosted application targets.',
    icon: faMicrosoft,
    tone: '#0078D4',
  },
  {
    id: 'gitlab-ci',
    name: 'GitLab CI',
    category: 'infra',
    description: 'Continuous integration pipelines for delivery.',
    icon: faGitlab,
    tone: '#FC6D26',
  },
  {
    id: 'jenkins',
    name: 'Jenkins',
    category: 'infra',
    description: 'Automation server for build and release jobs.',
    icon: faJenkins,
    tone: '#D24939',
  },
  {
    id: 'github-pages',
    name: 'GitHub Pages',
    category: 'infra',
    description: 'Static hosting for public learning applications.',
    icon: faGithub,
    tone: '#F5F6FF',
  },
  {
    id: 'makefile',
    name: 'Makefile',
    category: 'infra',
    description: 'Task automation for labs and content workflows.',
    icon: faTerminal,
    tone: '#77849C',
  },
  {
    id: 'shell',
    name: 'Shell',
    category: 'infra',
    description: 'Shell scripting for tooling and content pipelines.',
    icon: faTerminal,
    tone: '#4EAA25',
  },

  // Testing & Quality
  {
    id: 'jest',
    name: 'Jest',
    category: 'testing',
    description: 'Unit testing for TypeScript and JavaScript code.',
    icon: faVial,
    tone: '#C21325',
  },
  {
    id: 'vitest',
    name: 'Vitest',
    category: 'testing',
    description: 'Vite-native testing for frontend application code.',
    icon: faVial,
    tone: '#729B1B',
  },
  {
    id: 'postman',
    name: 'Postman',
    category: 'testing',
    description: 'API exploration and request verification.',
    icon: faBox,
    tone: '#FF6C37',
  },
  {
    id: 'insomnia',
    name: 'Insomnia',
    category: 'testing',
    description: 'API client used alongside service integration work.',
    icon: faBox,
    tone: '#4000BF',
  },

  // Tools & Workflow
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    description: 'Source control for collaborative engineering work.',
    icon: faGitAlt,
    tone: '#F05032',
  },
  {
    id: 'jira',
    name: 'Jira',
    category: 'tools',
    description: 'Issue tracking and Agile delivery coordination.',
    icon: faJira,
    tone: '#0052CC',
  },
]

export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Interfaces',
    lens: 'Responsive product UI, admin surfaces, and interactive client flows',
    skills: [
      'React',
      'Next.js',
      'Vue',
      'Nuxt',
      'TypeScript',
      'Tailwind CSS',
      'MUI',
      'React Native',
    ],
  },
  {
    id: 'backend',
    title: 'Services',
    lens: 'APIs, business logic, scheduled jobs, and realtime channels',
    skills: [
      'Java',
      'Spring Boot',
      'Node.js',
      'Nest.js',
      'Express',
      'Laravel',
      'PHP',
      'WebSocket',
    ],
  },
  {
    id: 'database',
    title: 'Data',
    lens: 'Modeling, queries, and persistence across relational and document stores',
    skills: ['MySQL', 'PostgreSQL', 'MongoDB', 'Knex', 'Sequelize', 'TypeORM'],
  },
  {
    id: 'tools',
    title: 'Delivery',
    lens: 'Versioning, containers, cloud targets, and CI that keep releases moving',
    skills: [
      'Git',
      'Docker',
      'AWS',
      'Azure',
      'GitLab CI',
      'Jenkins',
      'Jira',
      'Postman',
    ],
  },
]

/**
 * Highlighted core stack — no invented proficiency percentages.
 * Kept shorter so hierarchy is obvious vs the full catalog.
 */
export const featuredSkills: FeaturedSkill[] = [
  {
    id: 'spring',
    name: 'Spring Boot',
    detail: 'Java APIs & services',
    icon: faLeaf,
    tone: '#6DB33F',
  },
  {
    id: 'node',
    name: 'Node.js',
    detail: 'Express & Nest services',
    icon: faNodeJs,
    tone: '#68A063',
  },
  {
    id: 'laravel',
    name: 'Laravel',
    detail: 'PHP product platforms',
    icon: faLaravel,
    tone: '#FF2D20',
  },
  {
    id: 'react',
    name: 'React / Next.js',
    detail: 'Product UI & app shells',
    icon: faReact,
    tone: '#61DAFB',
  },
  {
    id: 'vue',
    name: 'Vue / Nuxt',
    detail: 'SPA & SSR interfaces',
    icon: faVuejs,
    tone: '#42B883',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    detail: 'Typed application code',
    icon: faJs,
    tone: '#3178C6',
  },
  {
    id: 'sql',
    name: 'MySQL / MongoDB',
    detail: 'Relational & document data',
    icon: faDatabase,
    tone: '#336791',
  },
  {
    id: 'docker',
    name: 'Docker',
    detail: 'Containers & labs',
    icon: faDocker,
    tone: '#2496ED',
  },
]

function normalizeTechLabel(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\.js$/i, '')
    .replace(/[\s/_-]+/g, '')
}

function technologyLabels(tech: Technology): string[] {
  return [tech.name, ...(tech.aliases ?? [])]
}

export function technologyMatchesLabel(
  tech: Technology,
  label: string,
): boolean {
  const needle = normalizeTechLabel(label)
  return technologyLabels(tech).some(
    (candidate) => normalizeTechLabel(candidate) === needle,
  )
}

export function getCategoryById(
  id: TechCategoryId,
): TechCategory | undefined {
  return techCategories.find((category) => category.id === id)
}

export function getRelatedProjects(tech: Technology) {
  return projects.filter((project) =>
    project.technologies.some((label) => technologyMatchesLabel(tech, label)),
  )
}

/** Roles that list this technology — helps visitors connect stack to career work. */
export function getRelatedExperience(tech: Technology) {
  return experience.filter((item) =>
    item.technologies.some((label) => technologyMatchesLabel(tech, label)),
  )
}

/** Map a featured chip to a catalog technology when names/aliases overlap. */
export function resolveFeaturedTechnology(
  featured: FeaturedSkill,
): Technology | undefined {
  const needles = featured.name.split('/').map((part) => part.trim())
  return technologies.find((tech) =>
    needles.some((needle) => technologyMatchesLabel(tech, needle)),
  )
}

export function filterTechnologies(
  items: Technology[],
  query: string,
  category: TechCategoryId | 'all',
): Technology[] {
  const q = query.trim().toLowerCase()
  return items.filter((tech) => {
    if (category !== 'all' && tech.category !== category) return false
    if (!q) return true
    return technologyLabels(tech).some((label) =>
      label.toLowerCase().includes(q),
    )
  })
}
