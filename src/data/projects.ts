import { publicUrl } from '../os/publicUrl'

export type ProjectAccentTone = 'primary' | 'secondary' | 'cyan'

export type ProjectCategory =
  | 'Frontend'
  | 'Full-Stack'
  | 'Web Applications'
  | 'Experiments'

export type Project = {
  id: string
  name: string
  shortDescription: string
  category: ProjectCategory
  role: string
  technologies: string[]
  /** Maps to shared OS accent tokens — never a one-off hex palette. */
  accentTone: ProjectAccentTone
  featured?: boolean
  /** Verified when live and/or GitHub links are confirmed public. */
  verified?: boolean
  links?: {
    live?: string
    github?: string
  }
  details: {
    overview: string
    problem: string
    solution: string
    role: string
    challenges: string
    result: string
    features: string[]
    screenshots: { src: string; alt: string }[]
  }
}

export const projects: Project[] = [
  {
    id: 'rean-algorithm',
    name: 'Rean Algorithm',
    shortDescription:
      'Interactive algorithm learning app — categorized lessons plus visual sorting, searching, and array/string demos.',
    category: 'Frontend',
    role: 'Sole creator · public learning project',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest', 'GitHub Pages'],
    accentTone: 'secondary',
    featured: true,
    verified: true,
    links: {
      live: 'https://bunsalcoder.github.io/rean-algorithm/',
      github: 'https://github.com/bunsalcoder/rean-algorithm',
    },
    details: {
      overview:
        'A React learning app for algorithms and data structures. Learners follow a roadmap of categories, open lesson pages, and run visual demos for sorting, searching, and common array/string patterns.',
      problem:
        'Algorithm study is often abstract. Without a clear path and step-oriented demos, it is hard to connect theory to what the code actually does.',
      solution:
        'Built a Vite + React + TypeScript app with categorized modules, comparison views, visualizer demos, Vitest coverage for core helpers, and a static GitHub Pages deploy.',
      role:
        'Designed and implemented the learning UI, algorithm modules, routing, visual demos, and Pages-ready build setup as the sole creator.',
      challenges:
        'Keeping many algorithm modules readable as a roadmap while making demos approachable, and holding visualization state clear enough to follow without overwhelming the learner.',
      result:
        'A live algorithm learning experience with interactive demos published on GitHub Pages.',
      features: [
        'Categorized algorithm roadmap and lessons',
        'Visual demos for sorting and searching',
        'Array and string pattern walkthroughs',
        'Static GitHub Pages deployment',
      ],
      screenshots: [
        {
          src: publicUrl('/projects/rean-algorithm.png'),
          alt: 'Rean Algorithm homepage showing algorithm categories and learning roadmap.',
        },
      ],
    },
  },
  {
    id: 'rean-linux',
    name: 'Rean Linux',
    shortDescription:
      'Next.js foundation for a practical Linux learning platform — from beginner topics toward advanced workflows.',
    category: 'Web Applications',
    role: 'Sole creator · public learning project',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'GitHub Pages'],
    accentTone: 'primary',
    verified: true,
    links: {
      live: 'https://bunsalcoder.github.io/rean-linux/',
      github: 'https://github.com/bunsalcoder/rean-linux',
    },
    details: {
      overview:
        'Rean means “Learn” in Khmer. Rean Linux is a practical Linux learning platform intended to cover fundamentals, terminal work, administration, networking, DevOps, and security — starting from a clean application shell.',
      problem:
        'Linux education materials are often fragmented across blogs and notes. Growing a durable curriculum needs a scalable app foundation before deep content lands.',
      solution:
        'Shipped a Next.js App Router foundation with TypeScript, Tailwind, accessible UI primitives, static export, and GitHub Actions deploying to GitHub Pages.',
      role:
        'Owned the application shell, config architecture, UI primitives, tooling, and Pages deploy workflow as the sole creator.',
      challenges:
        'Keeping the platform simple and performant while leaving room for a scalable MDX content tree and static hosting constraints.',
      result:
        'A live static learning shell on GitHub Pages, ready to grow lesson content without reworking the app structure.',
      features: [
        'Next.js App Router foundation',
        'Accessible UI primitives with Tailwind',
        'Static export for GitHub Pages',
        'GitHub Actions deploy workflow',
      ],
      screenshots: [
        {
          src: publicUrl('/projects/rean-linux.png'),
          alt: 'Rean Linux homepage showing the learning path and Linux category sections.',
        },
      ],
    },
  },
  {
    id: 'rean-docker',
    name: 'Rean Docker',
    shortDescription:
      'Docker learning path with a guided handbook, runnable labs, and a bilingual static site.',
    category: 'Full-Stack',
    role: 'Sole creator · public learning project',
    technologies: ['Docker', 'Python', 'JavaScript', 'HTML', 'CSS', 'Makefile', 'GitHub Pages'],
    accentTone: 'primary',
    verified: true,
    links: {
      live: 'https://bunsalcoder.github.io/rean-docker/',
      github: 'https://github.com/bunsalcoder/rean-docker',
    },
    details: {
      overview:
        'Learn Docker from absolute beginner to advanced — guided handbook chapters, labs, Compose workflows, security habits, and a static learning UI with English and Khmer content.',
      problem:
        'Container tooling is hard to learn without structured lessons and labs that stay aligned with the handbook as content grows.',
      solution:
        'Combined Markdown curriculum, lab folders, EN/KM content, sync/check scripts, and CI that publishes to GitHub Pages only after content checks pass.',
      role:
        'Owned curriculum structure, site reader, content sync tooling, bilingual layout, and deploy gates as the sole creator.',
      challenges:
        'Preventing English/Khmer content drift and failing deploys when handbook, labs, or site links fall out of sync.',
      result:
        'A live Docker learning site with handbook and labs people can open and follow end to end.',
      features: [
        'Guided handbook chapters',
        'Runnable lab folders',
        'English and Khmer content',
        'CI checks before Pages deploy',
      ],
      screenshots: [
        {
          src: publicUrl('/projects/rean-docker.png'),
          alt: 'Rean Docker homepage showing the Docker learning chapters and labs.',
        },
      ],
    },
  },
  {
    id: 'rean-git',
    name: 'Rean Git',
    shortDescription:
      'Hands-on Git learning site — handbook chapters, practice labs, and bilingual English/Khmer content.',
    category: 'Full-Stack',
    role: 'Sole creator · public learning project',
    technologies: ['JavaScript', 'Shell', 'Python', 'GitHub Pages', 'HTML', 'CSS'],
    accentTone: 'cyan',
    verified: true,
    links: {
      live: 'https://bunsalcoder.github.io/rean-git/',
      github: 'https://github.com/bunsalcoder/rean-git',
    },
    details: {
      overview:
        'A guided Git learning platform from beginner through advanced workflows: everyday commands, stash/rebase/bisect, collaboration patterns, and how Git stores history.',
      problem:
        'Git is easy to use poorly and hard to learn deeply without a structured path and practice labs that stay in sync with the handbook.',
      solution:
        'Built a static learning site with handbook chapters, runnable lab instructions, EN/KM localization, search, and CI content checks deployed on GitHub Pages.',
      role:
        'Designed the curriculum structure, site reader, lab catalog, sync scripts, and deployment pipeline as the sole creator.',
      challenges:
        'Keeping handbook sources, generated site Markdown, Khmer structure, and live Pages content in sync without silent drift.',
      result:
        'A live bilingual Git learning experience people can open immediately and practice against.',
      features: [
        'Beginner-to-advanced handbook',
        'Practice lab catalog',
        'English and Khmer localization',
        'Search and CI content checks',
      ],
      screenshots: [
        {
          src: publicUrl('/projects/rean-git.png'),
          alt: 'Rean Git homepage showing the learning path and chapter/lab list.',
        },
      ],
    },
  },
]

export const projectsEyebrow = 'SELECTED WORK'
export const projectsHeading = 'Projects'
export const projectsSubtitle =
  'Professional products from employment are listed first. Public learning projects below have a live demo and source.'

/** Shown when a public-project category is active and employment work is hidden. */
export const publicCategoryFilterNote =
  'These categories filter public learning projects only. Professional employment work is under All, and in Experience.'

export const professionalWorkHeading = 'Professional work'
export const professionalWorkNote =
  'Names and contributions already recorded in the CV and Experience. No public demo or repository is linked.'

export const publicProjectsHeading = 'Public learning projects'

export type ProfessionalWork = {
  id: string
  name: string
  /** Employment context. No public URL is verified for these entries. */
  context: string
  summary: string
  contribution: string
  /** Product names the source lists inside this effort. */
  products: string[]
  /**
   * Stack recorded for the role that did this work.
   * Not a per-screen inventory.
   */
  technologies: string[]
}

export const professionalWork: ProfessionalWork[] = [
  {
    id: 'mini-games',
    name: 'Entertainment mini-games',
    context: 'Professional · Metathought Technology',
    summary: 'Interactive entertainment mini-apps with realtime multiplayer.',
    contribution:
      'Developed the games and the WebSocket multiplayer communication.',
    products: ['Pop Star', 'Bubble Shooter', 'Blackjack', 'Slot Town', '4096'],
    technologies: ['Java', 'Spring Boot', 'React', 'Vue', 'WebSocket'],
  },
  {
    id: 'fundraising',
    name: 'Fundraising platform',
    context: 'Professional · Metathought Technology',
    summary:
      'Charity and fundraising management, including scheduled background work.',
    contribution:
      'Developed fundraising management features and backend services, with scheduled and background tasks in XXL-Job.',
    products: [],
    technologies: ['Java', 'Spring Boot', 'XXL-Job'],
  },
  {
    id: 'ecommerce',
    name: 'E-commerce workflows',
    context: 'Professional · Metathought Technology',
    summary:
      'Product management and transaction workflows on an e-commerce platform.',
    contribution:
      'Developed e-commerce features and connected backend APIs with third-party services.',
    products: [],
    technologies: ['Java', 'Spring Boot', 'REST API'],
  },
]

export function filterProfessionalWork(
  items: ProfessionalWork[],
  query: string,
  technology: string,
): ProfessionalWork[] {
  const q = query.trim().toLowerCase()
  return items.filter((item) => {
    if (technology !== 'all' && !item.technologies.includes(technology)) {
      return false
    }
    if (!q) return true
    const haystack = [
      item.name,
      item.context,
      item.summary,
      item.contribution,
      ...item.products,
      ...item.technologies,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

export const PROJECT_ACCENT_CSS: Record<ProjectAccentTone, string> = {
  primary: 'var(--accent-primary)',
  secondary: 'var(--accent-2)',
  cyan: 'var(--cyan)',
}

export function getProjectById(id: string): Project | undefined {
  return projects.find((project) => project.id === id)
}

/** Featured projects first; stable order otherwise. */
export function sortProjectsForBrowse(items: Project[]): Project[] {
  return [...items].sort((a, b) => {
    const featuredDelta = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    if (featuredDelta !== 0) return featuredDelta
    return 0
  })
}
