import {
  faArrowLeft,
  faBriefcase,
  faFolderOpen,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useOsReducedMotion } from '../../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../../os/motion'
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
  skillsSubtitle,
  techCategories,
  technologies,
  type TechCategoryId,
  type Technology,
} from '../../../../data/skills'
import { useWindowManager } from '../../../../os/WindowManagerContext'
import { MobileAppJump, MobileAppJumpRow } from './MobileAppChrome'

const ALL = 'all' as const
type CategoryFilter = typeof ALL | TechCategoryId

function TechnologyIcon({
  tech,
  size = 'sm',
}: {
  tech: Technology
  size?: 'sm' | 'md'
}) {
  return (
    <span
      className={`os-mapp-skill-icon os-mapp-skill-icon--${size}`}
      style={{
        background: `color-mix(in srgb, ${tech.tone} 18%, var(--mobile-surface, var(--surface-elevated)))`,
        color: tech.tone,
      }}
      aria-hidden
    >
      <FontAwesomeIcon icon={tech.icon} />
    </span>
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
      className="os-mapp-scroll scrollbar-thin"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
      transition={osTransition(reducedMotion, 'normal')}
    >
      <div className="os-mapp-scroll-inner">
        <button type="button" className="os-mapp-back" onClick={onBack}>
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden />
          Tech Stack
        </button>

        <header className="os-mapp-skill-detail-hero">
          <TechnologyIcon tech={tech} size="md" />
          <div>
            {category ? (
              <p className="os-mapp-skill-category">{category.title}</p>
            ) : null}
            <h2 className="os-mapp-skill-detail-title">{tech.name}</h2>
            <p className="os-mapp-body">{tech.description}</p>
          </div>
        </header>

        <section className="os-mapp-section">
          <h3 className="os-mapp-section-title">Used in experience</h3>
          {relatedRoles.length > 0 ? (
            <ul className="os-mapp-plain-list">
              {relatedRoles.map((role) => (
                <li key={role.id}>
                  <button
                    type="button"
                    className="os-mapp-related"
                    onClick={() => openApp('experience')}
                  >
                    <span className="os-mapp-related-icon" aria-hidden>
                      <FontAwesomeIcon icon={faBriefcase} />
                    </span>
                    <span className="os-mapp-related-copy">
                      <span className="os-mapp-related-name">{role.company}</span>
                      <span className="os-mapp-related-role">
                        {role.position} · {role.period}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="os-mapp-body">
              Not listed on a verified role technology set.
            </p>
          )}
        </section>

        <section className="os-mapp-section">
          <h3 className="os-mapp-section-title">Professional work</h3>
          {relatedWork.length > 0 ? (
            <ul className="os-mapp-plain-list">
              {relatedWork.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="os-mapp-related"
                    onClick={() => openApp('projects')}
                  >
                    <span className="os-mapp-related-icon" aria-hidden>
                      <FontAwesomeIcon icon={faBriefcase} />
                    </span>
                    <span className="os-mapp-related-copy">
                      <span className="os-mapp-related-name">{item.name}</span>
                      <span className="os-mapp-related-role">{item.context}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="os-mapp-body">
              Not named on a professional project entry.
            </p>
          )}
        </section>

        <section className="os-mapp-section">
          <h3 className="os-mapp-section-title">Public projects</h3>
          {relatedProjects.length > 0 ? (
            <ul className="os-mapp-plain-list">
              {relatedProjects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    className="os-mapp-related"
                    onClick={() =>
                      openApp('projects', { projectId: project.id })
                    }
                  >
                    <span className="os-mapp-related-icon" aria-hidden>
                      <FontAwesomeIcon icon={faFolderOpen} />
                    </span>
                    <span className="os-mapp-related-copy">
                      <span className="os-mapp-related-name">{project.name}</span>
                      <span className="os-mapp-related-role">{project.role}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="os-mapp-body">
              No public learning project lists this technology.
            </p>
          )}
        </section>

        <MobileAppJumpRow>
          <MobileAppJump appId="projects" label="Projects" />
          <MobileAppJump appId="experience" label="Experience" />
        </MobileAppJumpRow>
      </div>
    </motion.div>
  )
}

/** Mobile skills presentation — categories and icons from existing skills data. */
export default function MobileSkillsApp() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>(ALL)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const reducedMotion = useOsReducedMotion()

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

  return (
    <AnimatePresence mode="wait" initial={false}>
      {selected ? (
        <TechnologyDetail
          key={selected.id}
          tech={selected}
          onBack={() => setSelectedId(null)}
        />
      ) : (
        <motion.div
          key="list"
          className="os-mapp-scroll scrollbar-thin"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={osTransition(reducedMotion, 'normal')}
        >
          <div className="os-mapp-scroll-inner">
            <header className="os-mapp-intro">
              <h2 className="os-mapp-intro-title">Tech Stack</h2>
              <p className="os-mapp-intro-desc">{skillsSubtitle}</p>
              <p className="os-mapp-count" aria-live="polite">
                {filtered.length} of {technologies.length}
              </p>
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
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSelectedId(null)
                }}
                placeholder="Search technologies"
                className="os-mapp-search-input"
                aria-label="Search technologies"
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
              aria-label="Technology categories"
            >
              <button
                type="button"
                className={`os-mapp-filter-chip${category === ALL ? ' os-mapp-filter-chip--active' : ''}`}
                onClick={() => {
                  setSelectedId(null)
                  setCategory(ALL)
                }}
              >
                All
              </button>
              {techCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`os-mapp-filter-chip${category === cat.id ? ' os-mapp-filter-chip--active' : ''}`}
                  onClick={() => {
                    setSelectedId(null)
                    setCategory(cat.id)
                  }}
                  title={cat.title}
                >
                  {cat.shortTitle}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="os-mapp-empty">
                <p className="os-mapp-empty-title">No technologies match</p>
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
              <div className="os-mapp-skill-groups">
                {!filtersActive ? (
                  <section
                    className="os-mapp-skill-group"
                    aria-labelledby="m-skills-core"
                  >
                    <header className="os-mapp-skill-group-header">
                      <div>
                        <h3
                          id="m-skills-core"
                          className="os-mapp-skill-group-title"
                        >
                          {skillsCoreHeading}
                        </h3>
                        <p className="os-mapp-body">{skillsCoreDescription}</p>
                      </div>
                      <span className="os-mapp-count">
                        {featuredSkills.length}
                      </span>
                    </header>
                    <div className="os-mapp-skill-grid">
                      {featuredSkills.map((featured) => {
                        const resolved = resolveFeaturedTechnology(featured)
                        return (
                          <button
                            key={featured.id}
                            type="button"
                            className="os-mapp-skill-item"
                            disabled={!resolved}
                            onClick={() => {
                              if (resolved) setSelectedId(resolved.id)
                            }}
                          >
                            <span
                              className="os-mapp-skill-icon os-mapp-skill-icon--sm"
                              style={{
                                background: `color-mix(in srgb, ${featured.tone} 18%, var(--mobile-surface, var(--surface-elevated)))`,
                                color: featured.tone,
                              }}
                              aria-hidden
                            >
                              <FontAwesomeIcon icon={featured.icon} />
                            </span>
                            <span className="os-mapp-skill-name">
                              {featured.name}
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
                    className="os-mapp-skill-group"
                    aria-labelledby={`m-skills-${cat.id}`}
                  >
                    <header className="os-mapp-skill-group-header">
                      <h3
                        id={`m-skills-${cat.id}`}
                        className="os-mapp-skill-group-title"
                      >
                        {cat.title}
                      </h3>
                      <span className="os-mapp-count">{items.length}</span>
                    </header>
                    <div className="os-mapp-skill-grid os-mapp-skill-grid--bento">
                      {items.map((tech) => (
                        <button
                          key={tech.id}
                          type="button"
                          className="os-mapp-skill-item os-mapp-skill-item--bento"
                          onClick={() => setSelectedId(tech.id)}
                        >
                          <TechnologyIcon tech={tech} />
                          <span className="os-mapp-skill-copy">
                            <span className="os-mapp-skill-name">{tech.name}</span>
                            <span className="os-mapp-skill-desc">{tech.description}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            <MobileAppJumpRow>
              <MobileAppJump appId="projects" label="Projects" />
              <MobileAppJump appId="experience" label="Experience" />
            </MobileAppJumpRow>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
