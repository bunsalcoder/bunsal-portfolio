import {
  faArrowRight,
  faBriefcase,
  faCircleCheck,
  faFileLines,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  companyInitials,
  experience,
  experienceEyebrow,
  experienceHeading,
  experienceSubtitle,
  formatTotalExperience,
  isCurrentRole,
  type ExperienceItem,
} from '../../../data/experience'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../os/motion'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileExperienceApp from '../mobile/apps/MobileExperienceApp'
import Window from '../shell/Window'

function CompanyBrand({
  item,
  size = 40,
}: {
  item: ExperienceItem
  size?: number
}) {
  const initials = companyInitials(item.company)
  const [logoFailed, setLogoFailed] = useState(false)
  const showLogo = Boolean(item.logo) && !logoFailed

  return (
    <div
      className="experience-brand"
      style={{ width: size, height: size }}
    >
      {showLogo && item.logo ? (
        <span className="experience-logo-frame">
          <img
            className="experience-logo"
            src={item.logo.src}
            alt={item.logo.alt}
            width={size}
            height={size}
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

export default function ExperienceApp() {
  const { mode: presentation } = useOsPresentation()
  const { openApp } = useWindowManager()
  const reducedMotion = useOsReducedMotion()

  const [selectedId, setSelectedId] = useState<string>(
    () => experience.find(isCurrentRole)?.id ?? experience[0]?.id ?? '',
  )

  const totalExperience = useMemo(
    () => formatTotalExperience(experience),
    [],
  )

  const selectedRole =
    experience.find((item) => item.id === selectedId) ?? experience[0]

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

  const sidebar = (
    <div className="experience-sidebar-inner">
      <div className="experience-sidebar-summary">
        <p className="experience-sidebar-eyebrow">Career Timeline</p>
        <div className="experience-sidebar-badges">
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
        </div>
      </div>

      <nav className="experience-sidebar-list" aria-label="Companies">
        {experience.map((item) => {
          const active = item.id === selectedRole?.id
          const current = isCurrentRole(item)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-current={active ? 'true' : undefined}
              className={`experience-sidebar-item ${active ? 'experience-sidebar-item--active' : ''}`}
            >
              <CompanyBrand item={item} size={32} />
              <span className="experience-sidebar-item-copy">
                <span className="experience-sidebar-company">
                  {item.companyShort}
                  {current ? (
                    <span className="experience-chip-dot" aria-hidden />
                  ) : null}
                </span>
                <span className="experience-sidebar-period">{item.period}</span>
              </span>
            </button>
          )
        })}
      </nav>

      <div className="experience-sidebar-footer">
        <button
          type="button"
          className="projects-sidebar-jump"
          onClick={() => openApp('projects')}
        >
          <FontAwesomeIcon icon={faBriefcase} />
          <span>Projects</span>
        </button>
        <button
          type="button"
          className="projects-sidebar-jump"
          onClick={() => openApp('resume')}
        >
          <FontAwesomeIcon icon={faFileLines} />
          <span>Resume</span>
        </button>
      </div>
    </div>
  )

  return (
    <Window
      id="experience"
      sidebar={sidebar}
      sidebarClassName="experience-sidebar"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
    >
      <div className="experience-shell">
        <div className="experience-main scrollbar-thin">
          <div className="experience-main-inner">
            <header className="experience-detail-intro">
              <div>
                <p className="experience-eyebrow">{experienceEyebrow}</p>
                <h2 className="experience-title">{experienceHeading}</h2>
                <p className="experience-subtitle">{experienceSubtitle}</p>
              </div>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              {selectedRole ? (
                <motion.article
                  key={selectedRole.id}
                  data-experience-role={selectedRole.id}
                  className="experience-detail-card"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={osTransition(reducedMotion, 'normal')}
                >
                  <div className="experience-detail-hero">
                    <CompanyBrand item={selectedRole} size={48} />
                    <div className="experience-entry-heading">
                      <div className="experience-entry-title-row">
                        <h3 className="experience-role">
                          {selectedRole.position}
                        </h3>
                        {isCurrentRole(selectedRole) ? (
                          <span className="experience-current-badge">
                            <FontAwesomeIcon icon={faCircleCheck} />
                            Current
                          </span>
                        ) : null}
                      </div>
                      <p className="experience-company">
                        {selectedRole.company}
                      </p>
                      <div className="experience-meta">
                        <span className="experience-period">
                          {selectedRole.period}
                        </span>
                        {selectedRole.employmentType ? (
                          <>
                            <span className="experience-meta-sep" aria-hidden>
                              ·
                            </span>
                            <span className="experience-type">
                              {selectedRole.employmentType}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <p className="experience-overview">
                    {selectedRole.description}
                  </p>

                  <div className="experience-tech-row" aria-label="Technologies">
                    {selectedRole.technologies.map((tech) => (
                      <span key={tech} className="experience-tech">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="experience-bento-grid">
                    {selectedRole.achievements.length > 0 ? (
                      <section className="experience-bento-panel">
                        <h4 className="experience-block-title">
                          Key Achievements
                        </h4>
                        <ul className="experience-checklist">
                          {selectedRole.achievements.map((achievement) => (
                            <li key={achievement}>
                              <FontAwesomeIcon
                                icon={faCircleCheck}
                                className="experience-check-icon"
                                aria-hidden
                              />
                              <span>{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}

                    {selectedRole.highlights.length > 0 ? (
                      <section className="experience-bento-panel">
                        <h4 className="experience-block-title">
                          Day-to-Day Responsibilities
                        </h4>
                        <ul className="experience-list">
                          {selectedRole.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>

                  <div className="experience-detail-actions">
                    <button
                      type="button"
                      className="experience-jump"
                      onClick={() => openApp('projects')}
                    >
                      Related Projects
                      <FontAwesomeIcon icon={faArrowRight} />
                    </button>
                    <button
                      type="button"
                      className="experience-jump"
                      onClick={() => openApp('resume')}
                    >
                      Full Resume PDF
                      <FontAwesomeIcon icon={faArrowRight} />
                    </button>
                  </div>
                </motion.article>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Window>
  )
}
