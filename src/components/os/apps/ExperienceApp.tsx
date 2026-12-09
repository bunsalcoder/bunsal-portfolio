import {
  faArrowRight,
  faChevronDown,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  companyInitials,
  experience,
  experienceEyebrow,
  experienceHeading,
  experienceSubtitle,
  experienceYears,
  formatTotalExperience,
  isCurrentRole,
  roleTouchesYear,
  type ExperienceItem,
} from '../../../data/experience'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileExperienceApp from '../mobile/apps/MobileExperienceApp'
import Window from '../shell/Window'

function CompanyBrand({ item }: { item: ExperienceItem }) {
  const initials = companyInitials(item.company)
  const [logoFailed, setLogoFailed] = useState(false)
  const showLogo = Boolean(item.logo) && !logoFailed

  return (
    <div className="experience-brand">
      {showLogo && item.logo ? (
        <span className="experience-logo-frame">
          <img
            className="experience-logo"
            src={item.logo.src}
            alt={item.logo.alt}
            width={36}
            height={36}
            decoding="async"
            onError={() => setLogoFailed(true)}
          />
        </span>
      ) : (
        <span className="experience-initials" aria-hidden>
          {initials}
        </span>
      )}
    </div>
  )
}

function RoleEntry({
  item,
  expanded,
  active,
  onToggle,
}: {
  item: ExperienceItem
  expanded: boolean
  active: boolean
  onToggle: () => void
}) {
  const reducedMotion = useReducedMotion()
  const current = isCurrentRole(item)
  const previewTechs = item.technologies.slice(0, 5)
  const hasAchievements = item.achievements.length > 0
  const panelId = `experience-panel-${item.id}`
  const detailDuration = reducedMotion ? 0 : 0.24

  return (
    <li
      id={`experience-role-${item.id}`}
      data-experience-role={item.id}
      className={`experience-item ${active ? 'experience-item--active' : ''} ${current ? 'experience-item--current' : ''}`}
    >
      <span
        className={`experience-marker ${current ? 'experience-marker--current' : ''}`}
        aria-hidden
      />

      <article className="experience-entry">
        <div className="experience-entry-top">
          <CompanyBrand item={item} />

          <div className="experience-entry-heading">
            <div className="experience-entry-title-row">
              <h3 className="experience-role">{item.position}</h3>
              {current ? (
                <span className="experience-current-badge">
                  <FontAwesomeIcon icon={faCircleCheck} />
                  Current
                </span>
              ) : null}
            </div>
            <p className="experience-company">{item.company}</p>
            <div className="experience-meta">
              <span className="experience-period">{item.period}</span>
              {item.employmentType ? (
                <>
                  <span className="experience-meta-sep" aria-hidden>
                    ·
                  </span>
                  <span className="experience-type">{item.employmentType}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <p className="experience-overview">{item.description}</p>

        {!expanded ? (
          <div className="experience-tech-row" aria-label="Technologies">
            {previewTechs.map((tech) => (
              <span key={tech} className="experience-tech">
                {tech}
              </span>
            ))}
            {item.technologies.length > 5 ? (
              <span className="experience-tech experience-tech--more">
                +{item.technologies.length - 5}
              </span>
            ) : null}
          </div>
        ) : null}

        <button
          type="button"
          className="experience-expand"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span>{expanded ? 'Hide details' : 'Show responsibilities'}</span>
          <FontAwesomeIcon
            icon={faChevronDown}
            className={`experience-expand-icon ${expanded ? 'experience-expand-icon--open' : ''}`}
          />
        </button>

        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              id={panelId}
              key={`${item.id}-details`}
              className="experience-details"
              initial={
                reducedMotion ? false : { height: 0, opacity: 0 }
              }
              animate={{ height: 'auto', opacity: 1 }}
              exit={
                reducedMotion
                  ? undefined
                  : { height: 0, opacity: 0 }
              }
              transition={{
                duration: detailDuration,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ overflow: 'hidden' }}
            >
              <div className="experience-details-inner">
                {item.highlights.length > 0 ? (
                  <section className="experience-block">
                    <h4 className="experience-block-title">
                      Responsibilities &amp; contributions
                    </h4>
                    <ul className="experience-list">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {hasAchievements ? (
                  <section className="experience-block">
                    <h4 className="experience-block-title">Achievements</h4>
                    <ul className="experience-list experience-list--achievements">
                      {item.achievements.map((achievement) => (
                        <li key={achievement}>{achievement}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                <section className="experience-block">
                  <h4 className="experience-block-title">Technologies used</h4>
                  <div className="experience-tech-row">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="experience-tech">
                        {tech}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </article>
    </li>
  )
}

export default function ExperienceApp() {
  const { mode: presentation } = useOsPresentation()
  const { openApp } = useWindowManager()
  const reducedMotion = useReducedMotion()
  const mainRef = useRef<HTMLDivElement>(null)
  const scrollingRef = useRef(false)

  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const current = experience.find(isCurrentRole)
    return current?.id ?? experience[0]?.id ?? null
  })
  const [activeId, setActiveId] = useState<string>(
    () => experience.find(isCurrentRole)?.id ?? experience[0]?.id ?? '',
  )
  const [activeYear, setActiveYear] = useState<number | 'all'>('all')

  const totalExperience = useMemo(
    () => formatTotalExperience(experience),
    [],
  )
  const years = useMemo(() => experienceYears(experience), [])

  const visibleRoles = useMemo(() => {
    if (activeYear === 'all') return experience
    return experience.filter((item) => roleTouchesYear(item, activeYear))
  }, [activeYear])

  const resolvedActiveId = visibleRoles.some((item) => item.id === activeId)
    ? activeId
    : (visibleRoles[0]?.id ?? '')

  const scrollToRole = (id: string) => {
    const root = mainRef.current
    if (!root) return
    const el = root.querySelector<HTMLElement>(`[data-experience-role="${id}"]`)
    if (!el) return

    scrollingRef.current = true
    setActiveId(id)

    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'
    const canScrollInternally = root.scrollHeight > root.clientHeight + 1
    if (canScrollInternally) {
      const rootRect = root.getBoundingClientRect()
      const elRect = el.getBoundingClientRect()
      const nextTop = root.scrollTop + (elRect.top - rootRect.top) - 12
      root.scrollTo({ top: Math.max(0, nextTop), behavior })
    } else {
      el.scrollIntoView({ behavior, block: 'start' })
    }

    window.setTimeout(
      () => {
        scrollingRef.current = false
      },
      reducedMotion ? 50 : 320,
    )
  }

  useEffect(() => {
    if (presentation === 'mobile') return
    const root = mainRef.current
    if (!root) return

    const nodes = root.querySelectorAll<HTMLElement>('[data-experience-role]')
    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollingRef.current) return
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const next = visible?.target.getAttribute('data-experience-role')
        if (next) setActiveId(next)
      },
      { root, threshold: [0.25, 0.45, 0.65], rootMargin: '-8% 0px -48% 0px' },
    )

    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [presentation, visibleRoles])

  const toggleExpanded = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  if (presentation === 'mobile') {
    return (
      <Window
        id="experience"
        bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      >
        <MobileExperienceApp />
      </Window>
    )
  }

  return (
    <Window
      id="experience"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
    >
      <div className="experience-shell">
        <header className="experience-header">
          <div className="experience-header-copy">
            <p className="experience-eyebrow">{experienceEyebrow}</p>
            <h2 className="experience-title">{experienceHeading}</h2>
            <p className="experience-subtitle">{experienceSubtitle}</p>
          </div>
          <div className="experience-summary" aria-label="Career summary">
            {totalExperience ? (
              <span className="experience-summary-pill">
                <span className="experience-summary-label">Total</span>
                <span className="experience-summary-value">{totalExperience}</span>
              </span>
            ) : null}
            <span className="experience-summary-pill">
              <span className="experience-summary-label">Roles</span>
              <span className="experience-summary-value">{experience.length}</span>
            </span>
            <button
              type="button"
              className="experience-jump"
              onClick={() => openApp('projects')}
            >
              Projects
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
            <button
              type="button"
              className="experience-jump"
              onClick={() => openApp('resume')}
            >
              Resume
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </header>

        <div className="experience-nav" aria-label="Career navigation">
          <div className="experience-nav-row">
            <span className="experience-nav-label">Year</span>
            <button
              type="button"
              className={`experience-chip ${activeYear === 'all' ? 'experience-chip--active' : ''}`}
              onClick={() => setActiveYear('all')}
            >
              All
            </button>
            {years.map((year) => (
              <button
                key={year}
                type="button"
                className={`experience-chip ${activeYear === year ? 'experience-chip--active' : ''}`}
                onClick={() => setActiveYear(year)}
              >
                {year}
              </button>
            ))}
          </div>

          <div className="experience-nav-row experience-nav-row--roles">
            <span className="experience-nav-label">Role</span>
            {visibleRoles.map((item) => {
              const isActive = resolvedActiveId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`experience-chip experience-chip--role ${isActive ? 'experience-chip--active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToRole(item.id)}
                >
                  {item.companyShort}
                  {isCurrentRole(item) ? (
                    <span className="experience-chip-dot" aria-hidden />
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <div ref={mainRef} className="experience-main scrollbar-thin">
          <div className="experience-main-inner">
            {visibleRoles.length === 0 ? (
              <div className="experience-empty">
                <p className="experience-empty-title">No roles in this year</p>
                <p className="experience-empty-desc">
                  Choose another year or show the full career history.
                </p>
                <button
                  type="button"
                  className="experience-expand"
                  onClick={() => setActiveYear('all')}
                >
                  Show all roles
                </button>
              </div>
            ) : (
              <ol className="experience-timeline">
                {visibleRoles.map((item) => (
                  <RoleEntry
                    key={item.id}
                    item={item}
                    expanded={expandedId === item.id}
                    active={resolvedActiveId === item.id}
                    onToggle={() => toggleExpanded(item.id)}
                  />
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </Window>
  )
}
