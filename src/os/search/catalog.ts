import {
  faBell,
  faBorderAll,
  faCalendarDays,
  faClock,
  faCloudSun,
  faDesktop,
  faGaugeHigh,
  faGear,
  faGraduationCap,
  faLayerGroup,
  faMoon,
  faShareNodes,
  faSliders,
  faSun,
  faTableCells,
} from '@fortawesome/free-solid-svg-icons'
import { APPS } from '../apps'
import { professionalWork, projects } from '../../data/projects'
import {
  WIDGET_CENTER_IDS,
  WIDGET_CENTER_META,
} from '../widgets/center'
import type { SearchItem } from './types'

function appSearchItems(): SearchItem[] {
  return APPS.map((app) => ({
    id: `app:${app.id}`,
    category: 'application',
    title: app.title,
    description: `Open ${app.title}`,
    keywords: [app.shortLabel, app.id, 'application', 'app', 'open'],
    icon: { type: 'mac', kind: app.macIcon },
    target: { kind: 'app', appId: app.id },
  }))
}

function projectSearchItems(): SearchItem[] {
  return projects.map((project) => ({
    id: `project:${project.id}`,
    category: 'project',
    title: project.name,
    description: project.shortDescription,
    keywords: [
      project.category,
      project.role,
      ...project.technologies,
      'project',
      'portfolio',
    ],
    icon: { type: 'mac', kind: 'code' },
    target: { kind: 'project', projectId: project.id },
  }))
}

function professionalWorkSearchItems(): SearchItem[] {
  const items: SearchItem[] = professionalWork.map((work) => ({
    id: `work:${work.id}`,
    category: 'project',
    title: work.name,
    description: work.summary,
    keywords: [
      'professional',
      'employment',
      work.context,
      ...work.products,
      ...work.technologies,
    ],
    icon: { type: 'mac', kind: 'briefcase' },
    target: { kind: 'navigation', appId: 'projects' },
  }))

  for (const work of professionalWork) {
    for (const product of work.products) {
      items.push({
        id: `work-product:${work.id}:${product.toLowerCase().replace(/\s+/g, '-')}`,
        category: 'project',
        title: product,
        description: `${work.name} · ${work.context}`,
        keywords: ['professional', work.name, ...work.technologies],
        icon: { type: 'mac', kind: 'briefcase' },
        target: { kind: 'navigation', appId: 'projects' },
      })
    }
  }

  return items
}

function navigationSearchItems(): SearchItem[] {
  return [
    {
      id: 'nav:about',
      category: 'navigation',
      title: 'About Me',
      description: 'Portfolio profile and background',
      keywords: ['about', 'profile', 'bio', 'portfolio'],
      icon: { type: 'mac', kind: 'contacts' },
      target: { kind: 'navigation', appId: 'about', hint: 'profile' },
    },
    {
      id: 'nav:projects',
      category: 'navigation',
      title: 'My Projects',
      description: 'Browse portfolio projects',
      keywords: ['projects', 'work', 'portfolio', 'apps'],
      icon: { type: 'mac', kind: 'code' },
      target: { kind: 'navigation', appId: 'projects' },
    },
    {
      id: 'nav:skills',
      category: 'navigation',
      title: 'Technical Skills',
      description: 'Tech stack and tools',
      keywords: ['skills', 'stack', 'technologies', 'tools'],
      icon: { type: 'mac', kind: 'layers' },
      target: { kind: 'navigation', appId: 'skills' },
    },
    {
      id: 'nav:experience',
      category: 'navigation',
      title: 'Work Experience',
      description: 'Roles and career history',
      keywords: ['experience', 'work', 'career', 'jobs'],
      icon: { type: 'mac', kind: 'briefcase' },
      target: { kind: 'navigation', appId: 'experience' },
    },
    {
      id: 'nav:education',
      category: 'navigation',
      title: 'Education',
      description: 'Open About Me · Education',
      keywords: ['education', 'school', 'degree', 'university', 'college'],
      icon: { type: 'fa', icon: faGraduationCap },
      target: { kind: 'navigation', appId: 'about', hint: 'education' },
    },
    {
      id: 'nav:contact',
      category: 'navigation',
      title: 'Contact Information',
      description: 'Get in touch',
      keywords: ['contact', 'email', 'message', 'hire'],
      icon: { type: 'mac', kind: 'mail' },
      target: { kind: 'navigation', appId: 'contact' },
    },
    {
      id: 'nav:social',
      category: 'navigation',
      title: 'Social Profiles',
      description: 'Open Contact · Profiles',
      keywords: ['social', 'github', 'linkedin', 'profiles'],
      icon: { type: 'fa', icon: faShareNodes },
      target: { kind: 'navigation', appId: 'contact', hint: 'social' },
    },
    {
      id: 'nav:resume',
      category: 'navigation',
      title: 'Resume',
      description: 'View resume and download PDF',
      keywords: ['resume', 'cv', 'curriculum'],
      icon: { type: 'mac', kind: 'notes' },
      target: { kind: 'navigation', appId: 'resume' },
    },
  ]
}

function actionSearchItems(): SearchItem[] {
  const actions: SearchItem[] = [
    {
      id: 'action:theme-dark',
      category: 'action',
      title: 'Switch to Dark Mode',
      description: 'Use the dark appearance',
      keywords: ['dark', 'theme', 'appearance', 'night', 'mode'],
      icon: { type: 'fa', icon: faMoon },
      target: { kind: 'action', actionId: 'theme-dark' },
    },
    {
      id: 'action:theme-light',
      category: 'action',
      title: 'Switch to Light Mode',
      description: 'Use the light appearance',
      keywords: ['light', 'theme', 'appearance', 'day', 'mode'],
      icon: { type: 'fa', icon: faSun },
      target: { kind: 'action', actionId: 'theme-light' },
    },
    {
      id: 'action:widget-center',
      category: 'action',
      title: 'Open Widget Center',
      description: 'Weather, clocks, calendar, and more',
      keywords: ['widgets', 'dashboard', 'panel'],
      icon: { type: 'fa', icon: faTableCells },
      target: { kind: 'action', actionId: 'open-widget-center' },
    },
    {
      id: 'action:notification-center',
      category: 'action',
      title: 'Open Notification Center',
      description: 'View desktop notifications',
      keywords: ['notifications', 'alerts', 'bell'],
      icon: { type: 'fa', icon: faBell },
      target: { kind: 'action', actionId: 'open-notification-center' },
    },
    {
      id: 'action:control-center',
      category: 'action',
      title: 'Open Control Center',
      description: 'Quick system controls',
      keywords: ['control', 'center', 'brightness', 'toggles'],
      icon: { type: 'fa', icon: faSliders },
      target: { kind: 'action', actionId: 'open-control-center' },
    },
    {
      id: 'action:settings',
      category: 'action',
      title: 'Open System Settings',
      description: 'Appearance, wallpaper, and desktop prefs',
      keywords: ['settings', 'preferences', 'system', 'appearance'],
      icon: { type: 'fa', icon: faGear },
      target: { kind: 'action', actionId: 'open-settings' },
    },
    {
      id: 'action:show-desktop',
      category: 'action',
      title: 'Show Desktop',
      description: 'Hide open windows temporarily',
      keywords: ['desktop', 'hide', 'windows', 'show'],
      icon: { type: 'fa', icon: faDesktop },
      target: { kind: 'action', actionId: 'show-desktop' },
    },
    {
      id: 'action:mission-control',
      category: 'action',
      title: 'Open Mission Control',
      description: 'Overview of open application windows',
      keywords: [
        'mission',
        'control',
        'expose',
        'overview',
        'windows',
        'switch',
      ],
      icon: { type: 'fa', icon: faBorderAll },
      target: { kind: 'action', actionId: 'open-mission-control' },
    },
  ]

  const widgetIcons: Record<(typeof WIDGET_CENTER_IDS)[number], SearchItem['icon']> = {
    weather: { type: 'fa', icon: faCloudSun },
    worldClock: { type: 'fa', icon: faClock },
    calendar: { type: 'fa', icon: faCalendarDays },
    systemMonitor: { type: 'fa', icon: faGaugeHigh },
    focusTimer: { type: 'fa', icon: faLayerGroup },
  }

  for (const id of WIDGET_CENTER_IDS) {
    const meta = WIDGET_CENTER_META[id]
    actions.push({
      id: `action:widget:${id}`,
      category: 'action',
      title: `Open ${meta.label}`,
      description: `Open Widget Center · ${meta.label}`,
      keywords: [
        meta.label,
        id,
        'widget',
        ...meta.description.toLowerCase().split(/\s+/).slice(0, 6),
      ],
      icon: widgetIcons[id],
      target: { kind: 'action', actionId: `open-widget:${id}` },
    })
  }

  return actions
}

/** Static Spotlight catalog built from existing registries and portfolio data. */
export function buildSearchCatalog(): SearchItem[] {
  return [
    ...appSearchItems(),
    ...projectSearchItems(),
    ...professionalWorkSearchItems(),
    ...navigationSearchItems(),
    ...actionSearchItems(),
  ]
}

let cachedCatalog: SearchItem[] | null = null

export function getSearchCatalog(): SearchItem[] {
  if (!cachedCatalog) cachedCatalog = buildSearchCatalog()
  return cachedCatalog
}
