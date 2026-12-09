import { faGithub } from '@fortawesome/free-brands-svg-icons'
import {
  faArrowLeft,
  faCheck,
  faExternalLink,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMemo, useState } from 'react'
import {
  PROJECT_ACCENT_CSS,
  projects,
  projectsSubtitle,
  sortProjectsForBrowse,
  type Project,
  type ProjectCategory,
} from '../../../../data/projects'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
  MobileAppSection,
} from './MobileAppChrome'

const ALL = 'all' as const
type CategoryFilter = typeof ALL | ProjectCategory

function collectCategories(items: Project[]): ProjectCategory[] {
  const order: ProjectCategory[] = [
    'Web Applications',
    'Frontend',
    'Full-Stack',
    'Experiments',
  ]
  const present = new Set(items.map((p) => p.category))
  return order.filter((c) => present.has(c))
}

function ProjectCard({
  project,
  onOpen,
}: {
  project: Project
  onOpen: (id: string) => void
}) {
  const thumb = project.details.screenshots[0]
  const accent = PROJECT_ACCENT_CSS[project.accentTone]

  return (
    <button
      type="button"
      className="os-mapp-project-card"
      style={{ ['--project-accent' as string]: accent }}
      onClick={() => onOpen(project.id)}
    >
      <div className="os-mapp-project-thumb">
        {thumb ? (
          <img src={thumb.src} alt="" />
        ) : (
          <span className="os-mapp-project-thumb-mark" aria-hidden>
            {project.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>
      <div className="os-mapp-project-card-body">
        <div className="os-mapp-project-card-top">
          <span className="os-mapp-project-category">{project.category}</span>
          {project.featured ? (
            <span className="os-mapp-project-featured">Featured</span>
          ) : null}
        </div>
        <h3 className="os-mapp-project-title">{project.name}</h3>
        <p className="os-mapp-project-desc">{project.shortDescription}</p>
        <div className="os-mapp-chip-row">
          {project.technologies.slice(0, 3).map((tech) => (
            <span key={tech} className="os-mapp-chip os-mapp-chip--quiet">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </button>
  )
}

function ProjectDetail({
  project,
  onBack,
}: {
  project: Project
  onBack: () => void
}) {
  const screenshots = project.details.screenshots
  const accent = PROJECT_ACCENT_CSS[project.accentTone]
  const { overview, problem, solution, role, challenges, features, result } =
    project.details

  return (
    <MobileAppScroll
      aria-label={`${project.name} details`}
      className="os-mapp-project-detail"
    >
      <button type="button" className="os-mapp-back" onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden />
        Projects
      </button>

      <header
        className="os-mapp-project-detail-hero"
        style={{ ['--project-accent' as string]: accent }}
      >
        <span className="os-mapp-project-category">{project.category}</span>
        <h2 className="os-mapp-project-detail-title">{project.name}</h2>
        <p className="os-mapp-project-detail-role">{project.role}</p>
        {project.verified ? (
          <span className="os-mapp-project-verified">
            <FontAwesomeIcon icon={faCheck} aria-hidden />
            Verified
          </span>
        ) : null}
      </header>

      {screenshots.length > 0 ? (
        <div className="os-mapp-project-gallery" aria-label="Screenshots">
          {screenshots.map((shot) => (
            <img
              key={shot.src}
              src={shot.src}
              alt={shot.alt}
              className="os-mapp-project-shot"
            />
          ))}
        </div>
      ) : null}

      <MobileAppSection title="Overview">
        <p className="os-mapp-body">{overview}</p>
      </MobileAppSection>

      <MobileAppSection title="Purpose">
        <p className="os-mapp-body">{problem}</p>
        <p className="os-mapp-body">{solution}</p>
      </MobileAppSection>

      {features.length > 0 ? (
        <MobileAppSection title="Main features">
          <ul className="os-mapp-bullet-list">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </MobileAppSection>
      ) : null}

      <MobileAppSection title="Technology stack">
        <div className="os-mapp-chip-row">
          {project.technologies.map((tech) => (
            <span key={tech} className="os-mapp-chip">
              {tech}
            </span>
          ))}
        </div>
      </MobileAppSection>

      <MobileAppSection title="My contribution">
        <p className="os-mapp-body">{role}</p>
      </MobileAppSection>

      {challenges ? (
        <MobileAppSection title="Technical challenges">
          <p className="os-mapp-body">{challenges}</p>
        </MobileAppSection>
      ) : null}

      <MobileAppSection title="Result">
        <p className="os-mapp-body">{result}</p>
      </MobileAppSection>

      {(project.links?.live || project.links?.github) && (
        <div className="os-mapp-link-row">
          {project.links.live ? (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer"
              className="os-mapp-cta os-mapp-cta--accent"
            >
              <FontAwesomeIcon icon={faExternalLink} aria-hidden />
              Live demo
            </a>
          ) : null}
          {project.links.github ? (
            <a
              href={project.links.github}
              target="_blank"
              rel="noreferrer"
              className="os-mapp-cta"
            >
              <FontAwesomeIcon icon={faGithub} aria-hidden />
              GitHub
            </a>
          ) : null}
        </div>
      )}

      <MobileAppJumpRow>
        <MobileAppJump appId="contact" label="Contact" />
        <MobileAppJump appId="skills" label="Tech Stack" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}

type MobileProjectsAppProps = {
  selectedId: string | null
  onSelect: (id: string | null) => void
}

/** Mobile project listing and detail — state owned by ProjectsApp for deep links. */
export default function MobileProjectsApp({
  selectedId,
  onSelect,
}: MobileProjectsAppProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>(ALL)
  const categories = useMemo(() => collectCategories(projects), [])

  const selected = selectedId
    ? (projects.find((p) => p.id === selectedId) ?? null)
    : null

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = projects.filter((project) => {
      if (category !== ALL && project.category !== category) return false
      if (!q) return true
      const haystack =
        `${project.name} ${project.shortDescription} ${project.technologies.join(' ')}`.toLowerCase()
      return haystack.includes(q)
    })
    return sortProjectsForBrowse(matched)
  }, [category, query])

  if (selected) {
    return (
      <ProjectDetail project={selected} onBack={() => onSelect(null)} />
    )
  }

  const filtersActive = category !== ALL || query.trim().length > 0

  return (
    <MobileAppScroll aria-label="Projects">
      <header className="os-mapp-intro">
        <h2 className="os-mapp-intro-title">Selected work</h2>
        <p className="os-mapp-intro-desc">{projectsSubtitle}</p>
        <p className="os-mapp-count" aria-live="polite">
          {filtered.length} of {projects.length}
        </p>
        <MobileAppJumpRow>
          <MobileAppJump appId="experience" label="Experience" />
          <MobileAppJump appId="contact" label="Contact" />
        </MobileAppJumpRow>
      </header>

      <div className="os-mapp-search">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="os-mapp-search-icon"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects"
          className="os-mapp-search-input"
          aria-label="Search projects"
        />
        {query ? (
          <button
            type="button"
            className="os-mapp-search-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        ) : null}
      </div>

      <div className="os-mapp-filter-row" aria-label="Project categories">
        <button
          type="button"
          className={`os-mapp-filter-chip${category === ALL ? ' os-mapp-filter-chip--active' : ''}`}
          onClick={() => setCategory(ALL)}
        >
          All
        </button>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={`os-mapp-filter-chip${category === item ? ' os-mapp-filter-chip--active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="os-mapp-empty">
          <p className="os-mapp-empty-title">No projects match</p>
          <p className="os-mapp-empty-desc">
            Try another search or clear the category filter.
          </p>
          {filtersActive ? (
            <button
              type="button"
              className="os-mapp-back"
              onClick={() => {
                setQuery('')
                setCategory(ALL)
              }}
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="os-mapp-project-list">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={onSelect}
            />
          ))}
        </div>
      )}

      <MobileAppJumpRow>
        <MobileAppJump appId="contact" label="Contact" />
        <MobileAppJump appId="skills" label="Tech Stack" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}
