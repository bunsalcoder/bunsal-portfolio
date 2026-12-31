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

export type TechCategoryId =
  | 'frontend'
  | 'backend'
  | 'languages'
  | 'databases'
  | 'infra'
  | 'testing'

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

export const techCategories: TechCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    shortTitle: 'Frontend',
    description: 'Interfaces and client application stacks.',
  },
  {
    id: 'backend',
    title: 'Backend Development',
    shortTitle: 'Backend',
    description: 'APIs, services, jobs, and realtime application logic.',
  },
  {
    id: 'languages',
    title: 'Programming Languages',
    shortTitle: 'Languages',
    description: 'Languages used in product work and public projects.',
  },
  {
    id: 'databases',
    title: 'Databases',
    shortTitle: 'Databases',
    description: 'Relational and document stores, plus data-access libraries.',
  },
  {
    id: 'infra',
    title: 'DevOps & Infrastructure',
    shortTitle: 'DevOps',
    description: 'Containers, cloud platforms, CI, and delivery tooling.',
  },
  {
    id: 'testing',
    title: 'Testing & Engineering Tools',
    shortTitle: 'Testing & Tools',
    description: 'Tests, API clients, source control, and delivery tracking.',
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
    category: 'frontend',
    description: 'Cross-platform mobile UI with React, from the technical skills list.',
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
    description: 'Relational database listed in technical skills.',
    icon: faDatabase,
    tone: '#336791',
    aliases: ['Postgres'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'databases',
    description: 'Document database listed in technical skills.',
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
    description: 'Node ORM listed in technical skills.',
    icon: faDatabase,
    tone: '#52B0E7',
  },
  {
    id: 'typeorm',
    name: 'TypeORM',
    category: 'databases',
    description: 'TypeScript ORM listed in technical skills.',
    icon: faDatabase,
    tone: '#FE0902',
  },

  // Infrastructure & DevOps
  {
    id: 'docker',
    name: 'Docker',
    category: 'infra',
    description: 'Containers for learning labs and local workflows.',
    icon: faDocker,
    tone: '#2496ED',
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'infra',
    description: 'Cloud platform listed in training and the skills list.',
    icon: faAws,
    tone: '#FF9900',
  },
  {
    id: 'azure',
    name: 'Azure',
    category: 'infra',
    description: 'Cloud platform listed in training and the skills list.',
    icon: faMicrosoft,
    tone: '#0078D4',
  },
  {
    id: 'gitlab-ci',
    name: 'GitLab CI',
    category: 'infra',
    description: 'CI tooling listed for delivery workflows.',
    icon: faGitlab,
    tone: '#FC6D26',
  },
  {
    id: 'jenkins',
    name: 'Jenkins',
    category: 'infra',
    description: 'Build automation listed for delivery workflows.',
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
    category: 'testing',
    description: 'Source control for collaborative engineering work.',
    icon: faGitAlt,
    tone: '#F05032',
  },
  {
    id: 'jira',
    name: 'Jira',
    category: 'testing',
    description: 'Issue tracking used with Agile delivery.',
    icon: faJira,
    tone: '#0052CC',
  },
]
