import { faGithub } from '@fortawesome/free-brands-svg-icons'
import {
  faArrowLeft,
  faArrowRight,
  faBriefcase,
  faCheck,
  faCode,
  faEnvelope,
  faExternalLink,
  faFlask,
  faGlobe,
  faLayerGroup,
  faMagnifyingGlass,
  faStar,
  faTableCellsLarge,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useMemo, useState } from 'react'
import {
  filterProfessionalWork,
  getProjectById,
  professionalWork,
  professionalWorkHeading,
  professionalWorkNote,
  PROJECT_ACCENT_CSS,
  publicCategoryFilterNote,
  projects,
  projectsEyebrow,
  projectsHeading,
  projectsSubtitle,
  publicProjectsHeading,
  sortProjectsForBrowse,
  type ProfessionalWork,
  type Project,
  type ProjectCategory,
} from '../../../data/projects'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileProjectsApp from '../mobile/apps/MobileProjectsApp'
import Window from '../shell/Window'

const ALL = 'all' as const
const FEATURED = 'featured' as const

type CategoryFilter = typeof ALL | typeof FEATURED | ProjectCategory

const CATEGORY_ICON: Record<ProjectCategory, typeof faGlobe> = {
  Frontend: faCode,
  'Full-Stack': faLayerGroup,
  'Web Applications': faGlobe,
  Experiments: faFlask,
}

function collectCategories(items: Project[]): ProjectCategory[] {
  const order: ProjectCategory[] = [
    'Frontend',
    'Full-Stack',
    'Web Applications',
    'Experiments',
  ]
  const present = new Set(items.map((p) => p.category))
  return order.filter((c) => present.has(c))
}

function collectTechnologies(items: Project[]): string[] {
  const counts = new Map<string, number>()
  for (const project of items) {
    for (const tech of project.technologies) {
      counts.set(tech, (counts.get(tech) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tech]) => tech)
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
    <article
      className="projects-card projects-card--appstore"
      style={{ ['--project-accent' as string]: accent }}
    >
      <button
        type="button"
        className="projects-card-hit"
        onClick={() => onOpen(project.id)}
      >
        <div className="projects-card-appstore-row">
          <div className="projects-card-body">
            <div className="projects-card-top">
              <span className="projects-card-category">{project.category}</span>
              <span className="projects-card-badges">
                {project.featured ? (
                  <span className="projects-featured">Featured</span>
                ) : null}
                {project.verified ? (
                  <span className="projects-verified">
                    <FontAwesomeIcon icon={faCheck} />
                    Verified
                  </span>
                ) : null}
              </span>
            </div>
            <h3 className="projects-card-title">{project.name}</h3>
            <p className="projects-card-desc">{project.shortDescription}</p>
            <div className="projects-card-tags">
              {project.technologies.slice(0, 4).map((tech) => (
                <span key={tech} className="projects-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="projects-card-thumb projects-card-thumb--framed">
            {thumb ? (
              <img src={thumb.src} alt={thumb.alt} />
            ) : (
              <span className="projects-card-thumb-mark" aria-hidden>
                {project.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </button>

      <div className="projects-card-footer-pills">
        {project.links?.live ? (
          <a
            href={project.links.live}
            target="_blank"
            rel="noopener noreferrer"
            className="projects-pill-btn projects-pill-btn--primary"
          >
            Live Demo
          </a>
        ) : (
          <button
            type="button"
            className="projects-pill-btn projects-pill-btn--primary"
            onClick={() => onOpen(project.id)}
          >
            Inspect
          </button>
        )}
        {project.links?.github ? (
          <a
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="projects-pill-btn"
          >
            Source
          </a>
        ) : null}
        <button
          type="button"
          className="projects-card-action-link"
          onClick={() => onOpen(project.id)}
        >
          Details
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </article>
  )
}

function ProfessionalWorkSection({
  items,
  onOpenExperience,
}: {
  items: ProfessionalWork[]
  onOpenExperience: () => void
}) {
  if (items.length === 0) return null

  return (
    <section className="projects-work" aria-labelledby="projects-work-heading">
      <header className="projects-work-header">
        <h3 id="projects-work-heading" className="projects-section-title">
          {professionalWorkHeading}
        </h3>
        <p className="projects-section-note">{professionalWorkNote}</p>
      </header>
      <ul className="projects-work-list">
        {items.map((item) => (
          <li key={item.id} className="projects-work-card">
            <p className="projects-card-category">{item.context}</p>
            <h4 className="projects-work-name">{item.name}</h4>
            <p className="projects-work-summary">{item.summary}</p>
            {item.products.length > 0 ? (
              <ul className="projects-work-products" aria-label="Named products">
                {item.products.map((product) => (
                  <li key={product}>{product}</li>
                ))}
              </ul>
            ) : null}
            <p className="projects-work-contribution">
              <span className="projects-work-label">Contribution</span>
              {item.contribution}
            </p>
            <div>
              <span className="projects-work-label">Role stack</span>
              <div className="projects-work-footer">
                <div className="projects-card-tags">
                  {item.technologies.map((tech) => (
                    <span key={tech} className="projects-tag">
                      {tech}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="projects-jump"
                  onClick={onOpenExperience}
                >
                  View in Experience
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ProjectDetail({
  project,
  onBack,
}: {
  project: Project
  onBack: () => void
}) {
  const thumb = project.details.screenshots[0]
  const accent = PROJECT_ACCENT_CSS[project.accentTone]
  const { overview, problem, solution, role, challenges, features, result } =
    project.details

  return (
    <div
      className="projects-detail"
      style={{ ['--project-accent' as string]: accent }}
    >
      <button type="button" className="projects-back" onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to projects
      </button>

      <div className="projects-detail-hero">
        <div className="projects-detail-preview">
          {thumb ? (
            <img src={thumb.src} alt={thumb.alt} />
          ) : (
            <span className="projects-detail-preview-mark" aria-hidden>
              {project.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <div className="projects-detail-meta">
          <div className="projects-card-top">
            <span className="projects-card-category">Public · {project.category}</span>
            <span className="projects-card-badges">
              {project.featured ? (
                <span className="projects-featured">Featured</span>
              ) : null}
              {project.verified ? (
                <span className="projects-verified">
                  <FontAwesomeIcon icon={faCheck} />
                  Verified
                </span>
              ) : null}
            </span>
          </div>
          <h3 className="projects-detail-title">{project.name}</h3>
          <p className="projects-detail-role">{project.role}</p>
          <p className="projects-detail-body">{project.shortDescription}</p>
          <div className="projects-detail-links">
            {project.links?.live ? (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="projects-link projects-link--primary"
              >
                <FontAwesomeIcon icon={faExternalLink} />
                Live demo
              </a>
            ) : null}
            {project.links?.github ? (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="projects-link"
              >
                <FontAwesomeIcon icon={faGithub} />
                GitHub
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <section className="projects-detail-section">
        <h4 className="projects-detail-heading">Overview</h4>
        <p className="projects-detail-body">{overview}</p>
      </section>

      <section className="projects-detail-section">
        <h4 className="projects-detail-heading">Purpose</h4>
        <p className="projects-detail-body">{problem}</p>
        <p className="projects-detail-body">{solution}</p>
      </section>

      {features.length > 0 ? (
        <section className="projects-detail-section">
          <h4 className="projects-detail-heading">Main features</h4>
          <ul className="projects-feature-list">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="projects-detail-section">
        <h4 className="projects-detail-heading">Technology stack</h4>
        <div className="projects-stack">
          {project.technologies.map((tech) => (
            <span key={tech} className="projects-tag">
              {tech}
            </span>
          ))}
        </div>
      </section>

      <section className="projects-detail-section">
        <h4 className="projects-detail-heading">My contribution</h4>
        <p className="projects-detail-body">{role}</p>
      </section>

      {challenges ? (
        <section className="projects-detail-section">
          <h4 className="projects-detail-heading">Technical challenges</h4>
          <p className="projects-detail-body">{challenges}</p>
        </section>
      ) : null}

      <section className="projects-detail-section">
        <h4 className="projects-detail-heading">Result</h4>
        <p className="projects-detail-body">{result}</p>
      </section>
    </div>
  )
}

export default function ProjectsApp() {
  const { mode: presentation } = useOsPresentation()
  const { openApp, projectsDeepLink, clearProjectsDeepLink } =
    useWindowManager()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>(ALL)
  const [technology, setTechnology] = useState<string>(ALL)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [seenDeepLinkRequestId, setSeenDeepLinkRequestId] = useState<
    number | null
  >(null)

  const categories = useMemo(() => collectCategories(projects), [])
  const technologies = useMemo(() => collectTechnologies(projects), [])

  if (
    projectsDeepLink != null &&
    projectsDeepLink.requestId !== seenDeepLinkRequestId
  ) {
    setSeenDeepLinkRequestId(projectsDeepLink.requestId)
    const match = getProjectById(projectsDeepLink.projectId)
    if (match) {
      setSelectedId(match.id)
    }
  }

  useEffect(() => {
    if (!projectsDeepLink) return
    clearProjectsDeepLink()
  }, [projectsDeepLink, clearProjectsDeepLink])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = projects.filter((project) => {
      if (category === FEATURED && !project.featured) return false
      if (
        category !== ALL &&
        category !== FEATURED &&
        project.category !== category
      ) {
        return false
      }
      if (technology !== ALL && !project.technologies.includes(technology)) {
        return false
      }
      if (!q) return true
      const haystack = `${project.name} ${project.shortDescription} ${project.technologies.join(' ')}`.toLowerCase()
      return haystack.includes(q)
    })
    return sortProjectsForBrowse(matched)
  }, [category, technology, query])

  const professionalVisible = useMemo(() => {
    if (category !== ALL) return []
    return filterProfessionalWork(professionalWork, query, technology)
  }, [category, query, technology])

  const selected = selectedId ? (getProjectById(selectedId) ?? null) : null

  const queryActive = query.trim().length > 0
  const categoryActive = category !== ALL
  const technologyActive = technology !== ALL
  const filtersActive = categoryActive || technologyActive || queryActive

  const clearFilters = () => {
    setQuery('')
    setCategory(ALL)
    setTechnology(ALL)
  }

  if (presentation === 'mobile') {
    return (
      <Window
        id="projects"
        bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      >
        <MobileProjectsApp
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </Window>
    )
  }

  const sidebar = (
    <div className="projects-sidebar-inner">
      <div className="projects-sidebar-search">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="projects-search-icon"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (selectedId) setSelectedId(null)
          }}
          placeholder="Search projects..."
          className="projects-search-input"
          aria-label="Search projects"
        />
        {queryActive ? (
          <button
            type="button"
            className="projects-search-clear-btn"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        ) : null}
      </div>

      <nav className="projects-sidebar-nav" aria-label="Public learning projects">
        <p className="projects-sidebar-group-label">Discover</p>
        <button
          type="button"
          className={`projects-sidebar-item ${category === ALL ? 'projects-sidebar-item--active' : ''}`}
          onClick={() => {
            setSelectedId(null)
            setCategory(ALL)
          }}
        >
          <FontAwesomeIcon icon={faTableCellsLarge} className="projects-sidebar-icon" />
          <span>All Projects</span>
          <span className="projects-sidebar-badge">{projects.length}</span>
        </button>

        <button
          type="button"
          className={`projects-sidebar-item ${category === FEATURED ? 'projects-sidebar-item--active' : ''}`}
          onClick={() => {
            setSelectedId(null)
            setCategory(FEATURED)
          }}
        >
          <FontAwesomeIcon icon={faStar} className="projects-sidebar-icon" />
          <span>Featured</span>
        </button>

        <p className="projects-sidebar-group-label">Categories</p>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={`projects-sidebar-item ${category === item ? 'projects-sidebar-item--active' : ''}`}
            onClick={() => {
              setSelectedId(null)
              setCategory(item)
            }}
          >
            <FontAwesomeIcon
              icon={CATEGORY_ICON[item]}
              className="projects-sidebar-icon"
            />
            <span>{item}</span>
          </button>
        ))}
      </nav>

      <div className="projects-sidebar-footer">
        <button
          type="button"
          className="projects-sidebar-jump"
          onClick={() => openApp('experience')}
        >
          <FontAwesomeIcon icon={faBriefcase} />
          <span>Experience</span>
        </button>
        <button
          type="button"
          className="projects-sidebar-jump"
          onClick={() => openApp('contact')}
        >
          <FontAwesomeIcon icon={faEnvelope} />
          <span>Contact</span>
        </button>
      </div>
    </div>
  )

  return (
    <Window
      id="projects"
      sidebar={sidebar}
      sidebarClassName="projects-sidebar"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
    >
      <div className="projects-shell">
        <div className="projects-main scrollbar-thin">
          <div className="projects-main-inner">
            <div className="projects-hero-banner">
              <div className="projects-hero-banner-copy">
                <p className="projects-eyebrow">{projectsEyebrow}</p>
                <h2 className="projects-title">{projectsHeading}</h2>
                <p className="projects-subtitle">
                  {category === ALL || category === FEATURED
                    ? projectsSubtitle
                    : publicCategoryFilterNote}
                </p>
              </div>
              <div className="projects-hero-banner-meta">
                <span className="projects-count">
                  {selected
                    ? '1 selected'
                    : `${filtered.length} of ${projects.length} public`}
                </span>
                {filtersActive && !selected ? (
                  <button
                    type="button"
                    className="projects-clear"
                    onClick={clearFilters}
                  >
                    <FontAwesomeIcon icon={faXmark} className="mr-1" />
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            {!selected ? (
              <div
                className="projects-tech-strip"
                role="group"
                aria-label="Technology"
              >
                <button
                  type="button"
                  className={`projects-chip projects-chip--tech ${technology === ALL ? 'projects-chip--active' : ''}`}
                  onClick={() => setTechnology(ALL)}
                >
                  All stacks
                </button>
                {technologies.slice(0, 10).map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    className={`projects-chip projects-chip--tech ${technology === tech ? 'projects-chip--active' : ''}`}
                    onClick={() => setTechnology(tech)}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            ) : null}

            {selected ? (
              <div className="projects-panel motion-smooth">
                <ProjectDetail
                  project={selected}
                  onBack={() => setSelectedId(null)}
                />
              </div>
            ) : professionalVisible.length === 0 && filtered.length === 0 ? (
              <div className="projects-empty motion-smooth">
                <p className="projects-empty-title">No projects match</p>
                <p className="projects-empty-desc">
                  Try a different search term or clear the category and
                  technology filters.
                </p>
                {filtersActive ? (
                  <button
                    type="button"
                    className="projects-back"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>
            ) : (
              <>
                <section
                  className="projects-public"
                  aria-labelledby="projects-public-heading"
                >
                  <h3 id="projects-public-heading" className="projects-section-title">
                    {publicProjectsHeading}
                  </h3>
                  {filtered.length === 0 ? (
                    <p className="projects-section-note">
                      No public learning projects match these filters.
                    </p>
                  ) : (
                    <div className="projects-grid projects-grid--appstore motion-smooth">
                      {filtered.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onOpen={setSelectedId}
                        />
                      ))}
                    </div>
                  )}
                </section>

                <ProfessionalWorkSection
                  items={professionalVisible}
                  onOpenExperience={() => openApp('experience')}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </Window>
  )
}
