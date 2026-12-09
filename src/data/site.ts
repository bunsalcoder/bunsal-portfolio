export const site = {
  name: 'Bunsal',
  fullName: 'Bunsal',
  role: 'Software Engineer · Full-Stack Developer',
  email: 'hul.bunsal@gmail.com',
  location: 'Based in Phnom Penh, Cambodia',
  locationShort: 'Phnom Penh',
  availability: 'Open to interesting opportunities',
  status: 'Open to opportunities',
  resumeUrl: '/docs/HUL Bunsal - Full-Stack Application.pdf',
  resumeFileName: 'HUL Bunsal - Full-Stack Application.pdf',
  summary:
    'I build scalable web applications, entertainment mini-apps, real-time multiplayer features, e-commerce flows, and fundraising systems using Spring Boot, Laravel, Node.js, React, Next.js, Vue, and Nuxt.',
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

export const focusAreas = [
  {
    id: 'realtime',
    title: 'Real-time systems',
    note: 'WebSocket multiplayer, live state, turn-based sync',
    href: '#projects',
  },
  {
    id: 'platforms',
    title: 'Product platforms',
    note: 'Admin tools, fundraising flows, e-commerce features',
    href: '#projects',
  },
  {
    id: 'interactive',
    title: 'Interactive products',
    note: 'Mini-apps, games, and constrained entertainment UIs',
    href: '#projects',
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
