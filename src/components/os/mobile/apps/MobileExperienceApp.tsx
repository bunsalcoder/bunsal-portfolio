import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  companyInitials,
  experience,
  formatTotalExperience,
  isCurrentRole,
  type ExperienceItem,
} from '../../../../data/experience'
import { useOsReducedMotion } from '../../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../../os/motion'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
} from './MobileAppChrome'

function CompanyBrand({ item }: { item: ExperienceItem }) {
  const initials = companyInitials(item.company)
  const [logoFailed, setLogoFailed] = useState(false)
  const showLogo = Boolean(item.logo) && !logoFailed

  return (
    <div className="os-mapp-exp-brand">
      {showLogo && item.logo ? (
        <img
          className="os-mapp-exp-logo"
          src={item.logo.src}
          alt={item.logo.alt}
          width={40}
          height={40}
          decoding="async"
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <span className="os-mapp-exp-initials" aria-hidden>
          {initials}
        </span>
      )}
    </div>
  )
}

/** iOS 26 Experience view — company selector pills, role hero card, and inset grouped verified checklist. */
export default function MobileExperienceApp() {
  const reducedMotion = useOsReducedMotion()
  const totalExperience = useMemo(
    () => formatTotalExperience(experience),
    [],
  )
  const [selectedId, setSelectedId] = useState<string>(
    () => experience.find(isCurrentRole)?.id ?? experience[0]?.id ?? '',
  )

  const activeRole =
    experience.find((item) => item.id === selectedId) ?? experience[0]

  return (
    <MobileAppScroll aria-label="Experience" className="os-mapp-experience-ios">
      <header className="os-mapp-intro">
        <h2 className="os-mapp-intro-title">Experience</h2>
        <p className="os-mapp-intro-desc">
          {experience.length} Roles
          {totalExperience ? ` · ${totalExperience}` : ''} · Full-Stack
          Engineering
        </p>
      </header>

      <div
        className="os-mapp-company-pills"
        role="tablist"
        aria-label="Companies"
      >
        {experience.map((item) => {
          const active = item.id === activeRole?.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`os-mapp-company-pill${active ? ' os-mapp-company-pill--active' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.companyShort}
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {activeRole ? (
          <motion.div
            key={activeRole.id}
            className="os-mapp-exp-focused"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={osTransition(reducedMotion, 'normal')}
          >
            <article className="os-mapp-exp-card os-mapp-exp-card--hero">
              <div className="os-mapp-exp-top">
                <CompanyBrand item={activeRole} />
                <div className="os-mapp-exp-heading">
                  <div className="os-mapp-exp-title-row">
                    <h3 className="os-mapp-exp-role">{activeRole.position}</h3>
                    {isCurrentRole(activeRole) ? (
                      <span className="os-mapp-exp-current">
                        <span className="os-mapp-status-dot" aria-hidden />
                        Current
                      </span>
                    ) : null}
                  </div>
                  <p className="os-mapp-exp-company">{activeRole.company}</p>
                  <p className="os-mapp-exp-period">
                    {activeRole.period}
                    {activeRole.employmentType
                      ? ` · ${activeRole.employmentType}`
                      : ''}
                  </p>
                </div>
              </div>

              <p className="os-mapp-body">{activeRole.description}</p>

              <div className="os-mapp-chip-row" aria-label="Technologies">
                {activeRole.technologies.map((tech) => (
                  <span key={tech} className="os-mapp-chip os-mapp-chip--quiet">
                    {tech}
                  </span>
                ))}
              </div>
            </article>

            {activeRole.achievements.length > 0 ? (
              <section className="os-mapp-inset-group">
                <h4 className="os-mapp-inset-heading">VERIFIED ACHIEVEMENTS</h4>
                <ul className="os-mapp-checklist-card">
                  {activeRole.achievements.map((achievement) => (
                    <li key={achievement} className="os-mapp-checklist-row">
                      <FontAwesomeIcon
                        icon={faCircleCheck}
                        className="os-mapp-checklist-icon"
                        aria-hidden
                      />
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {activeRole.highlights.length > 0 ? (
              <section className="os-mapp-inset-group">
                <h4 className="os-mapp-inset-heading">RESPONSIBILITIES</h4>
                <ul className="os-mapp-checklist-card">
                  {activeRole.highlights.map((highlight) => (
                    <li key={highlight} className="os-mapp-checklist-row">
                      <span className="os-mapp-bullet-dot" aria-hidden />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <MobileAppJumpRow>
        <MobileAppJump appId="resume" label="Resume" />
        <MobileAppJump appId="projects" label="Projects" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}
