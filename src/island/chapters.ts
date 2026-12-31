import { BriefcaseBusiness, CodeXml, FileText, FolderOpen, House, Mail, UserRound } from 'lucide-react'
import { site } from '../data/site'
import { experienceSubtitle } from '../data/experience'
import { contactSubtitle } from '../data/contact'

// Projected widths of the shoreline and sailboat at the three outer stops.
export const islandWidths: Partial<Record<number, number>> = { 1: 20.8, 4: 19.4, 6: 21 }

// Locations are shared by the buildings, camera targets and projected map labels.
export const chapters = [
  { label: 'Home', icon: House, title: site.name, summary: site.tagline, action: 'Start Tour', place: '', color: '#e44a26',
    x: 0, z: 0, height: 0, angle: 0 },
  { label: 'About', icon: UserRound, title: 'About me', summary: site.tagline, action: 'Meet Bunsal',
    place: 'Bunsal’s Studio', color: '#b94224',
    x: -5.65, z: 1, height: 3.45, angle: .38 },
  { label: 'Skills', icon: CodeXml, title: 'Tech stack', action: 'Browse Skills',
    place: 'Tech Observatory', color: '#086a89',
    summary: 'From React and Vue interfaces to Spring Boot services, databases and deployment tools.',
    x: 4.35, z: -3, height: 5.05, angle: -.32 },
  { label: 'Projects', icon: FolderOpen, title: 'Selected work', action: 'View Projects',
    place: 'Project Arcade', color: '#6944a5',
    summary: 'Explore my Rean learning apps, multiplayer games, fundraising tools and e-commerce work.',
    x: -.9, z: 3.85, height: 3.05, angle: -.19 },
  { label: 'Experience', icon: BriefcaseBusiness, title: 'Experience', summary: experienceSubtitle, action: 'See My Career',
    place: 'Clocktower Station', color: '#097467',
    x: -4.25, z: -3.8, height: 5.2, angle: .24 },
  { label: 'Résumé', icon: FileText, title: 'My résumé', action: 'View Résumé',
    place: 'Archive Pavilion', color: '#954818',
    summary: 'My full-stack experience, education and technical background in one place.',
    x: 0, z: -1.5, height: 6.5, angle: -.12 },
  { label: 'Contact', icon: Mail, title: 'Get in touch', summary: contactSubtitle, action: 'Contact Me',
    place: 'Harbor Beacon', color: '#a72e50',
    x: 6.2, z: 2.15, height: 4.5, angle: -.44 },
] as const
