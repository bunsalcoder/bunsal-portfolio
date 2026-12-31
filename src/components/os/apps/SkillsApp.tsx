import {
  faArrowLeft,
  faBriefcase,
  faFolderOpen,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../os/motion'
import { useMemo, useState } from 'react'
import {
  featuredSkills,
  filterTechnologies,
  getCategoryById,
  getRelatedExperience,
  getRelatedProfessionalWork,
  getRelatedProjects,
  resolveFeaturedTechnology,
  skillsCoreDescription,
  skillsCoreHeading,
  skillsEyebrow,
  skillsHeading,
  skillsSubtitle,
  techCategories,
  technologies,
  type TechCategoryId,
  type Technology,
} from '../../../data/skills'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileSkillsApp from '../mobile/apps/MobileSkillsApp'
import Window from '../shell/Window'

const ALL = 'all' as const

type CategoryFilter = typeof ALL | TechCategoryId

function TechnologyIcon({
  tech,
  size = 'md',
}: {
  tech: Technology
  size?: 'sm' | 'md' | 'lg'
}) {
  return (
    <span
      className={`skills-tech-icon skills-tech-icon--${size}`}
      style={{
        background: `color-mix(in srgb, ${tech.tone} 18%, var(--surface-elevated))`,
        color: tech.tone,
      }}
      aria-hidden
    >
      <FontAwesomeIcon icon={tech.icon} />
    </span>
  )
}

function TechnologyCard({
  tech,
  selected,
  onSelect,
}: {
  tech: Technology
  selected: boolean
  onSelect: (id: string) => void
}) {
  return (
    <button
      type="button"
      className={`skills-tech ${selected ? 'skills-tech--selected' : ''}`}
      onClick={() => onSelect(tech.id)}
      aria-pressed={selected}
    >
      <TechnologyIcon tech={tech} />
      <span className="skills-tech-copy">
        <span className="skills-tech-name">{tech.name}</span>
        <span className="skills-tech-desc">{tech.description}</span>
      </span>
    </button>
  )
}

function TechnologyDetail({
  tech,
  onBack,
}: {
  tech: Technology
  onBack: () => void
}) {
  const { openApp } = useWindowManager()
  const category = getCategoryById(tech.category)
  const relatedProjects = getRelatedProjects(tech)
  const relatedWork = getRelatedProfessionalWork(tech)
  const relatedRoles = getRelatedExperience(tech)
  const reducedMotion = useOsReducedMotion()

  return (
    <motion.div
      className="skills-detail"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
      transition={osTransition(reducedMotion, 'normal')}
    >
      <button type="button" className="skills-back" onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to stack
      </button>

      <div className="skills-detail-hero">
        <TechnologyIcon tech={tech} size="lg" />
        <div className="skills-detail-meta">
          {category ? (
            <span className="skills-detail-category">{category.title}</span>
          ) : null}
          <h3 className="skills-detail-title">{tech.name}</h3>
          <p className="skills-detail-desc">{tech.description}</p>
        </div>
      </div>

      <section className="skills-detail-section">
        <h4 className="skills-detail-heading">Used in experience</h4>
        {relatedRoles.length > 0 ? (
          <ul className="skills-related-list">
            {relatedRoles.map((role) => (
              <li key={role.id}>
                <button
                  type="button"
                  className="skills-related-item"
                  onClick={() => openApp('experience')}
                >
                  <span className="skills-related-icon" aria-hidden>
                    <FontAwesomeIcon icon={faBriefcase} />
                  </span>
                  <span className="skills-related-copy">
                    <span className="skills-related-name">{role.company}</span>
                    <span className="skills-related-role">
                      {role.position} · {role.period}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="skills-detail-empty">
            Not listed on a verified role technology set — check related
            projects below when available.
          </p>
        )}
      </section>

      <section className="skills-detail-section">
        <h4 className="skills-detail-heading">Professional work</h4>
        {relatedWork.length > 0 ? (
          <ul className="skills-related-list">
            {relatedWork.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="skills-related-item"
                  onClick={() => openApp('projects')}
                >
                  <span className="skills-related-icon" aria-hidden>
                    <FontAwesomeIcon icon={faBriefcase} />
                  </span>
                  <span className="skills-related-copy">
                    <span className="skills-related-name">{item.name}</span>
                    <span className="skills-related-role">{item.context}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="skills-detail-empty">
            Not named on a professional project entry.
          </p>
        )}
      </section>

      <section className="skills-detail-section">
        <h4 className="skills-detail-heading">Public projects</h4>
        {relatedProjects.length > 0 ? (
          <ul className="skills-related-list">
            {relatedProjects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  className="skills-related-item"
                  onClick={() =>
                    openApp('projects', { projectId: project.id })
                  }
                >
                  <span className="skills-related-icon" aria-hidden>
                    <FontAwesomeIcon icon={faFolderOpen} />
                  </span>
                  <span className="skills-related-copy">
                    <span className="skills-related-name">{project.name}</span>
                    <span className="skills-related-role">{project.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="skills-detail-empty">
            No public learning project lists this technology.
          </p>
        )}
      </section>
    </motion.div>
  )
}

export default function SkillsApp() {
  const { mode: presentation } = useOsPresentation()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>(ALL)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(
    () => filterTechnologies(technologies, query, category),
    [query, category],
  )

  const grouped = useMemo(() => {
    return techCategories
      .map((cat) => ({
        category: cat,
        items: filtered.filter((tech) => tech.category === cat.id),
      }))
      .filter((group) => group.items.length > 0)
  }, [filtered])

  const selected = selectedId
    ? (technologies.find((tech) => tech.id === selectedId) ?? null)
    : null

  const filtersActive = category !== ALL || query.trim().length > 0

  const clearFilters = () => {
    setQuery('')
    setCategory(ALL)
  }

  const setCategoryFilter = (id: CategoryFilter) => {
    setSelectedId(null)
    setCategory(id)
  }

  if (presentation === 'mobile') {
    return (
      <Window
        id="skills"
        bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      >
        <MobileSkillsApp />
      </Window>
    )
  }

  return (
    <Window id="skills" bodyClassName="flex min-h-0 flex-col overflow-hidden p-0">
      <div className="skills-shell">
        <header className="skills-header">
          <div className="skills-header-copy">
            <p className="skills-eyebrow">{skillsEyebrow}</p>
            <h2 className="skills-title">{skillsHeading}</h2>
            <p className="skills-subtitle">{skillsSubtitle}</p>
          </div>
          <span className="skills-count" aria-live="polite">
            {selected
              ? '1 selected'
              : `${filtered.length} of ${technologies.length}`}
          </span>
        </header>

        {!selected ? (
          <div className="skills-filters skills-filters--macos">
            <div
              className="skills-segmented"
              role="group"
              aria-label="Technology categories"
            >
              <button
                type="button"
                className={`skills-seg-btn ${category === ALL ? 'skills-seg-btn--active' : ''}`}
                onClick={() => setCategoryFilter(ALL)}
              >
                All
              </button>
              {techCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`skills-seg-btn ${category === cat.id ? 'skills-seg-btn--active' : ''}`}
                  onClick={() => setCategoryFilter(cat.id)}
                  title={cat.title}
                >
                  {cat.shortTitle}
                </button>
              ))}
            </div>

            <div className="skills-toolbar-right">
              <div className="skills-search">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="skills-search-icon"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setSelectedId(null)
                  }}
                  placeholder="Search technologies"
                  className="skills-search-input"
                  aria-label="Search technologies"
                />
                {query ? (
                  <button
                    type="button"
                    className="skills-search-clear"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </button>
                ) : null}
              </div>
              {filtersActive ? (
                <button
                  type="button"
                  className="skills-clear"
                  onClick={clearFilters}
                >
                  <FontAwesomeIcon icon={faXmark} className="mr-1" />
                  Reset
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="skills-main scrollbar-thin">
          <div className="skills-main-inner">
            <AnimatePresence mode="wait" initial={false}>
              {selected ? (
                <TechnologyDetail
                  key={selected.id}
                  tech={selected}
                  onBack={() => setSelectedId(null)}
                />
              ) : filtered.length === 0 ? (
                <div key="empty" className="skills-empty motion-smooth">
                  <p className="skills-empty-title">No technologies match</p>
                  <p className="skills-empty-desc">
                    Try another search term or clear the category filter.
                  </p>
                  {filtersActive ? (
                    <button
                      type="button"
                      className="skills-back"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>
              ) : (
                <div key="grid" className="skills-groups motion-smooth">
                  {!filtersActive ? (
                    <section
                      className="skills-group skills-group--core"
                      aria-labelledby="skills-core-heading"
                    >
                      <header className="skills-group-header">
                        <div>
                          <h3
                            id="skills-core-heading"
                            className="skills-group-title"
                          >
                            {skillsCoreHeading}
                          </h3>
                          <p className="skills-group-desc">
                            {skillsCoreDescription}
                          </p>
                        </div>
                        <span className="skills-group-count">
                          {featuredSkills.length}
                        </span>
                      </header>
                      <div className="skills-core-grid">
                        {featuredSkills.map((featured) => {
                          const resolved = resolveFeaturedTechnology(featured)
                          return (
                            <button
                              key={featured.id}
                              type="button"
                              className="skills-core-chip"
                              onClick={() => {
                                if (resolved) setSelectedId(resolved.id)
                              }}
                              disabled={!resolved}
                            >
                              <span
                                className="skills-tech-icon skills-tech-icon--sm"
                                style={{
                                  background: `color-mix(in srgb, ${featured.tone} 18%, var(--surface-elevated))`,
                                  color: featured.tone,
                                }}
                                aria-hidden
                              >
                                <FontAwesomeIcon icon={featured.icon} />
                              </span>
                              <span className="skills-core-copy">
                                <span className="skills-core-name">
                                  {featured.name}
                                </span>
                                <span className="skills-core-detail">
                                  {featured.detail}
                                </span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </section>
                  ) : null}
                  {grouped.map(({ category: cat, items }) => (
                    <section
                      key={cat.id}
                      className="skills-group"
                      data-skills-category={cat.id}
                      aria-labelledby={`skills-cat-${cat.id}`}
                    >
                      <header className="skills-group-header">
                        <div>
                          <h3
                            id={`skills-cat-${cat.id}`}
                            className="skills-group-title"
                          >
                            {cat.title}
                          </h3>
                          <p className="skills-group-desc">{cat.description}</p>
                        </div>
                        <span className="skills-group-count">
                          {items.length}
                        </span>
                      </header>
                      <div className="skills-grid">
                        {items.map((tech) => (
                          <TechnologyCard
                            key={tech.id}
                            tech={tech}
                            selected={selectedId === tech.id}
                            onSelect={setSelectedId}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Window>
  )
}
