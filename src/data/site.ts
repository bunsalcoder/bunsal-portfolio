import { publicUrl } from '../os/publicUrl'
import type { AppId } from '../os/types'

export const site = {
  name: 'Bunsal',
  fullName: 'Bunsal',
  role: 'Full-Stack Developer',
  email: 'hul.bunsal@gmail.com',
  location: 'Based in Phnom Penh, Cambodia',
  locationShort: 'Phnom Penh',
  availability: 'Open to interesting opportunities',
  status: 'Open to opportunities',
  resumeUrl: publicUrl('/docs/HUL Bunsal - Full-Stack Application.pdf'),
  resumeFileName: 'HUL Bunsal - Full-Stack Application.pdf',
  /**
   * Short first-impression line for desktop greeting / identity surfaces.
   * Keep factual — no tenure, metrics, or seniority claims.
   */
  tagline:
    'I build web applications end to end: backend services, product interfaces, realtime features, and business systems.',
  summary:
    'Full-stack developer in Phnom Penh. Work covers Java and Spring Boot services, Node.js and Laravel APIs, and product UI in React, Next.js, Vue, and Nuxt — including WebSocket multiplayer, scheduled jobs, and payment or third-party integrations.',
  /**
   * Professional profile destinations. Only non-empty values are shown in UI.
   * LinkedIn URL supplied by owner (BUN-011); share/utm query params stripped.
   */
  social: {
    github: 'https://github.com/bunsalcoder',
    linkedin: 'https://www.linkedin.com/in/bunsal-hul-ba1a8b297',
    email: 'mailto:hul.bunsal@gmail.com',
  },
} as const

/** Focus areas shown in About. Each opens the app that holds the evidence. */
export const focusAreas: {
  id: string
  title: string
  note: string
  appId: AppId
}[] = [
  {
    id: 'services',
    title: 'Backend services',
    note: 'APIs, business logic, scheduled jobs, and integrations',
    appId: 'experience',
  },
  {
    id: 'interfaces',
    title: 'Product interfaces',
    note: 'React, Next.js, Vue, and Nuxt applications',
    appId: 'skills',
  },
  {
    id: 'products',
    title: 'Business and realtime products',
    note: 'Mini-games, fundraising, and e-commerce workflows',
    appId: 'projects',
  },
  {
    id: 'learning',
    title: 'Public learning apps',
    note: 'Algorithms, Linux, Docker, and Git — live and on GitHub',
    appId: 'projects',
  },
]

export const education = [
  {
    degree: 'B.A. Computer Science',
    school: 'University of Puthisastra',
    period: '2022 — 2024',
  },
  {
    degree: 'A.S. Information Technology',
    school: 'Passerelles Numériques Cambodia',
    period: '2019 — 2022',
  },
] as const
