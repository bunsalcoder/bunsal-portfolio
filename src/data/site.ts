import { publicUrl } from '../os/publicUrl'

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
    'I build reliable web products across Spring Boot, Node.js, Laravel, React, and Vue — APIs, product UI, and realtime features.',
  summary:
    'Full-stack developer focused on shipping maintainable web applications: backend services in Java/Spring Boot, Node.js/Express, and Laravel; frontend product UI in React, Next.js, Vue, and Nuxt; plus MySQL/MongoDB data work, Docker-based delivery, WebSocket multiplayer features, and scheduled background jobs.',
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

/** Focus areas shown in About — open Projects when selected. */
export const focusAreas = [
  {
    id: 'realtime',
    title: 'Realtime systems',
    note: 'WebSocket multiplayer, live state, and turn-based sync',
  },
  {
    id: 'platforms',
    title: 'Product platforms',
    note: 'Admin tools, fundraising flows, and e-commerce features',
  },
  {
    id: 'interactive',
    title: 'Interactive products',
    note: 'Mini-apps, games, and constrained entertainment UIs',
  },
] as const

export const education = [
  {
    degree: 'B.A. Computer Science',
    school: 'University of Puthisastra',
    period: '2022 — 2024',
  },
  {
    degree: 'A.S. Information Technology',
    school: 'Passerelles Numériques Cambodia',
    period: '2019 — 2021',
  },
] as const
