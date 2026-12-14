import { faGithub } from '@fortawesome/free-brands-svg-icons'
import {
  faArrowLeft,
  faCheck,
  faChevronDown,
  faExternalLink,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMemo, useState } from 'react'
import {
  filterProfessionalWork,
  professionalWork,
  professionalWorkHeading,
  professionalWorkNote,
  PROJECT_ACCENT_CSS,
  publicCategoryFilterNote,
  projects,
  projectsSubtitle,
  publicProjectsHeading,
  sortProjectsForBrowse,
  type ProfessionalWork,
  type Project,
  type ProjectCategory,
} from '../../../../data/projects'
import { useWindowManager } from '../../../../os/WindowManagerContext'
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
          <span className="os-mapp-project-category">
            Public · {project.category}
          </span>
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

function ProfessionalWorkSection({ items }: { items: ProfessionalWork[] }) {
  const { openApp } = useWindowManager()
  if (items.length === 0) return null

  return (
    <section className="os-mapp-work" aria-labelledby="os-mapp-work-heading">
      <h3 id="os-mapp-work-heading" className="os-mapp-section-title">
        {professionalWorkHeading}
      </h3>
      <p className="os-mapp-body">{professionalWorkNote}</p>
      <ul className="os-mapp-work-list">
        {items.map((item) => (
          <li key={item.id} className="os-mapp-work-card">
            <p className="os-mapp-project-category">{item.context}</p>
            <h3 className="os-mapp-project-title">{item.name}</h3>
            <p className="os-mapp-project-desc">{item.summary}</p>
            {item.products.length > 0 ? (
              <ul className="os-mapp-work-products" aria-label="Named products">
                {item.products.map((product) => (
                  <li key={product}>{product}</li>
                ))}
              </ul>
            ) : null}
            <p className="os-mapp-body">
              <span className="os-mapp-work-label">Contribution</span>
              {item.contribution}
            </p>
            <div>
              <span className="os-mapp-work-label">Role stack</span>
              <div className="os-mapp-chip-row">
              {item.technologies.map((tech) => (
                <span key={tech} className="os-mapp-chip os-mapp-chip--quiet">
                  {tech}
                </span>
              ))}
              </div>
            </div>
            <button
              type="button"
              className="os-mapp-back"
              onClick={() => openApp('experience')}
            >
              View in Experience
            </button>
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
        <span className="os-mapp-project-category">
          Public · {project.category}
        </span>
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
              rel="noopener noreferrer"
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
              rel="noopener noreferrer"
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
  const [technology, setTechnology] = useState<string>(ALL)
  const [techFiltersOpen, setTechFiltersOpen] = useState(false)
  const categories = useMemo(() => collectCategories(projects), [])
  const technologies = useMemo(() => collectTechnologies(projects), [])

  const selected = selectedId
    ? (projects.find((p) => p.id === selectedId) ?? null)
    : null

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = projects.filter((project) => {
      if (category !== ALL && project.category !== category) return false
      if (technology !== ALL && !project.technologies.includes(technology)) {
        return false
      }
      if (!q) return true
      const haystack =
        `${project.name} ${project.shortDescription} ${project.technologies.join(' ')}`.toLowerCase()
      return haystack.includes(q)
    })
    return sortProjectsForBrowse(matched)
  }, [category, technology, query])

  const professionalVisible = useMemo(() => {
    if (category !== ALL) return []
    return filterProfessionalWork(professionalWork, query, technology)
  }, [category, query, technology])

  if (selected) {
    return (
      <ProjectDetail project={selected} onBack={() => onSelect(null)} />
    )
  }

  const queryActive = query.trim().length > 0
  const categoryActive = category !== ALL
  const technologyActive = technology !== ALL
  const filtersActive = categoryActive || technologyActive || queryActive
  const activeFilterCount =
    (categoryActive ? 1 : 0) + (technologyActive ? 1 : 0) + (queryActive ? 1 : 0)

  const clearFilters = () => {
    setQuery('')
    setCategory(ALL)
    setTechnology(ALL)
  }

  return (
    <MobileAppScroll
      aria-label="Projects"
      className="os-mapp-projects-browse"
    >
      <header className="os-mapp-intro os-mapp-intro--compact">
        <div className="os-mapp-intro-row">
          <h2 className="os-mapp-intro-title">Selected work</h2>
          <p className="os-mapp-count" aria-live="polite">
            {filtered.length}/{projects.length} public
          </p>
        </div>
        <p
          className={
            category === ALL
              ? 'os-mapp-intro-desc os-mapp-intro-desc--tight'
              : 'os-mapp-intro-desc'
          }
        >
          {category === ALL ? projectsSubtitle : publicCategoryFilterNote}
        </p>
      </header>

      <ProfessionalWorkSection items={professionalVisible} />

      <div className="os-mapp-projects-controls">
        <div className="os-mapp-search os-mapp-search--compact">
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

        <div
          className="os-mapp-filter-row"
          role="group"
          aria-label="Public learning projects"
        >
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

        <div className="os-mapp-tech-panel">
          <div className="os-mapp-tech-summary">
            <button
              type="button"
              className={`os-mapp-more-toggle${techFiltersOpen ? ' os-mapp-more-toggle--open' : ''}`}
              aria-expanded={techFiltersOpen}
              aria-controls="os-mapp-tech-filters"
              onClick={() => setTechFiltersOpen((open) => !open)}
            >
              More filters
              {technologyActive && !techFiltersOpen ? (
                <span className="os-mapp-more-badge">1</span>
              ) : null}
              <FontAwesomeIcon icon={faChevronDown} aria-hidden />
            </button>
            {filtersActive ? (
              <button
                type="button"
                className="os-mapp-filter-reset"
                onClick={clearFilters}
              >
                Reset
                {activeFilterCount > 0 ? (
                  <span className="os-mapp-more-badge">{activeFilterCount}</span>
                ) : null}
              </button>
            ) : null}
          </div>

          {technologyActive && !techFiltersOpen ? (
            <button
              type="button"
              className="os-mapp-filter-chip os-mapp-filter-chip--active os-mapp-filter-chip--tech"
              onClick={() => setTechFiltersOpen(true)}
              aria-label={`Technology filter: ${technology}. Expand to change.`}
            >
              {technology}
            </button>
          ) : null}

          {techFiltersOpen ? (
            <div
              id="os-mapp-tech-filters"
              className="os-mapp-filter-row os-mapp-filter-row--wrap motion-smooth"
              role="group"
              aria-label="Technology"
            >
              <button
                type="button"
                className={`os-mapp-filter-chip os-mapp-filter-chip--tech${technology === ALL ? ' os-mapp-filter-chip--active' : ''}`}
                onClick={() => setTechnology(ALL)}
              >
                All
              </button>
              {technologies.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  className={`os-mapp-filter-chip os-mapp-filter-chip--tech${technology === tech ? ' os-mapp-filter-chip--active' : ''}`}
                  onClick={() => setTechnology(tech)}
                >
                  {tech}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {professionalVisible.length === 0 && filtered.length === 0 ? (
        <div className="os-mapp-empty">
          <p className="os-mapp-empty-title">No projects match</p>
          <p className="os-mapp-empty-desc">
            Try another search or clear the category and technology filters.
          </p>
          {filtersActive ? (
            <button type="button" className="os-mapp-back" onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <section aria-labelledby="os-mapp-public-heading">
            <h3 id="os-mapp-public-heading" className="os-mapp-section-title">
              {publicProjectsHeading}
            </h3>
            {filtered.length === 0 ? (
              <p className="os-mapp-body">
                No public learning projects match these filters.
              </p>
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
        </section>
      )}

      <MobileAppJumpRow>
        <MobileAppJump appId="experience" label="Experience" />
        <MobileAppJump appId="contact" label="Contact" />
        <MobileAppJump appId="skills" label="Tech Stack" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}
