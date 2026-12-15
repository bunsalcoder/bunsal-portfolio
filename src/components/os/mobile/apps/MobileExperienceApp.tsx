import {
  faChevronDown,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useOsReducedMotion } from '../../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../../os/motion'
import {
  companyInitials,
  experience,
  experienceSubtitle,
  formatTotalExperience,
  isCurrentRole,
  type ExperienceItem,
} from '../../../../data/experience'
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
          width={36}
          height={36}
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

function RoleCard({
  item,
  expanded,
  onToggle,
}: {
  item: ExperienceItem
  expanded: boolean
  onToggle: () => void
}) {
  const reducedMotion = useOsReducedMotion()
  const current = isCurrentRole(item)
  const panelId = `mobile-experience-panel-${item.id}`
  const previewTechs = item.technologies.slice(0, 4)

  return (
    <li
      className={`os-mapp-exp-item${current ? ' os-mapp-exp-item--current' : ''}`}
    >
      <span
        className={`os-mapp-exp-marker${current ? ' os-mapp-exp-marker--current' : ''}`}
        aria-hidden
      />
      <article className="os-mapp-exp-card">
        <div className="os-mapp-exp-top">
          <CompanyBrand item={item} />
          <div className="os-mapp-exp-heading">
            <div className="os-mapp-exp-title-row">
              <h3 className="os-mapp-exp-role">{item.position}</h3>
              {current ? (
                <span className="os-mapp-exp-current">
                  <FontAwesomeIcon icon={faCircleCheck} aria-hidden />
                  Current
                </span>
              ) : null}
            </div>
            <p className="os-mapp-exp-company">{item.company}</p>
            <p className="os-mapp-exp-period">
              {item.period}
              {item.employmentType ? ` · ${item.employmentType}` : ''}
            </p>
          </div>
        </div>

        <p className="os-mapp-body">{item.description}</p>

        {!expanded ? (
          <div className="os-mapp-chip-row" aria-label="Technologies">
            {previewTechs.map((tech) => (
              <span key={tech} className="os-mapp-chip os-mapp-chip--quiet">
                {tech}
              </span>
            ))}
            {item.technologies.length > 4 ? (
              <span className="os-mapp-chip os-mapp-chip--quiet">
                +{item.technologies.length - 4}
              </span>
            ) : null}
          </div>
        ) : null}

        <button
          type="button"
          className="os-mapp-expand"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span>{expanded ? 'Hide details' : 'Show responsibilities'}</span>
          <FontAwesomeIcon
            icon={faChevronDown}
            className={`os-mapp-expand-icon${expanded ? ' os-mapp-expand-icon--open' : ''}`}
            aria-hidden
          />
        </button>

        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              id={panelId}
              key={`${item.id}-details`}
              className="os-mapp-exp-details"
              initial={reducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
              transition={osTransition(reducedMotion, 'normal')}
              style={{ overflow: 'hidden' }}
            >
              <div className="os-mapp-exp-details-inner">
                {item.highlights.length > 0 ? (
                  <section>
                    <h4 className="os-mapp-block-title">
                      Responsibilities &amp; contributions
                    </h4>
                    <ul className="os-mapp-bullet-list">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {item.achievements.length > 0 ? (
                  <section>
                    <h4 className="os-mapp-block-title">Achievements</h4>
                    <ul className="os-mapp-bullet-list">
                      {item.achievements.map((achievement) => (
                        <li key={achievement}>{achievement}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                <section>
                  <h4 className="os-mapp-block-title">Technologies used</h4>
                  <div className="os-mapp-chip-row">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="os-mapp-chip">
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

/** Mobile career timeline — compact vertical layout from existing experience data. */
export default function MobileExperienceApp() {
  const totalExperience = useMemo(
    () => formatTotalExperience(experience),
    [],
  )
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const current = experience.find(isCurrentRole)
    return current?.id ?? experience[0]?.id ?? null
  })

  return (
    <MobileAppScroll aria-label="Experience">
      <header className="os-mapp-intro">
        <h2 className="os-mapp-intro-title">Career</h2>
        <p className="os-mapp-intro-desc">{experienceSubtitle}</p>
        <div className="os-mapp-summary-row" aria-label="Career summary">
          {totalExperience ? (
            <span className="os-mapp-summary-pill">
              <span className="os-mapp-summary-label">Total</span>
              <span className="os-mapp-summary-value">{totalExperience}</span>
            </span>
          ) : null}
          <span className="os-mapp-summary-pill">
            <span className="os-mapp-summary-label">Roles</span>
            <span className="os-mapp-summary-value">{experience.length}</span>
          </span>
        </div>
      </header>

      <ol className="os-mapp-exp-timeline">
        {experience.map((item) => (
          <RoleCard
            key={item.id}
            item={item}
            expanded={expandedId === item.id}
            onToggle={() =>
              setExpandedId((prev) => (prev === item.id ? null : item.id))
            }
          />
        ))}
      </ol>

      <MobileAppJumpRow>
        <MobileAppJump appId="resume" label="Resume" />
        <MobileAppJump appId="projects" label="Projects" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}
