import {
  faArrowRight,
  faBriefcase,
  faEnvelope,
  faFileLines,
  faGraduationCap,
  faLanguage,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import profileDark from '../../../assets/profile.jpg'
import profileLight from '../../../assets/profile-light.jpg'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../os/motion'
import {
  aboutApproach,
  aboutBio,
  aboutExpertise,
  aboutEyebrow,
  aboutHeading,
  aboutHighlights,
  aboutInterests,
  aboutIntro,
  aboutLanguages,
  aboutNav,
  aboutPhilosophy,
  type AboutSectionId,
} from '../../../data/about'
import { experience } from '../../../data/experience'
import { education, focusAreas, site } from '../../../data/site'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileAboutApp from '../mobile/apps/MobileAboutApp'
import Window from '../shell/Window'

function SectionBlock({
  id,
  children,
  delay = 0,
}: {
  id: AboutSectionId
  children: ReactNode
  delay?: number
}) {
  const reduced = useOsReducedMotion()

  return (
    <motion.section
      id={`about-${id}`}
      data-about-section={id}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        ...osTransition(reduced, 'smooth'),
        delay: reduced ? 0 : delay,
      }}
      className="about-section"
    >
      {children}
    </motion.section>
  )
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description?: string
}) {
  return (
    <header className="about-section-header">
      {eyebrow ? <p className="about-eyebrow">{eyebrow}</p> : null}
      <h3 className="about-section-title">{title}</h3>
      {description ? (
        <p className="about-section-desc">{description}</p>
      ) : null}
    </header>
  )
}

function AppJump({
  appId,
  label,
  onOpen,
}: {
  appId: AppId
  label: string
  onOpen: (id: AppId) => void
}) {
  return (
    <button
      type="button"
      className="about-app-jump"
      onClick={() => onOpen(appId)}
    >
      <span>{label}</span>
      <FontAwesomeIcon icon={faArrowRight} />
    </button>
  )
}

export default function AboutApp() {
  const { mode: presentation } = useOsPresentation()
  const { openApp } = useWindowManager()
  const [active, setActive] = useState<AboutSectionId>('overview')
  const mainRef = useRef<HTMLDivElement>(null)
  const scrollingRef = useRef(false)

  const reducedMotion = useOsReducedMotion()

  const scrollToSection = (id: AboutSectionId) => {
    const root = mainRef.current
    if (!root) return
    const el = root.querySelector<HTMLElement>(`[data-about-section="${id}"]`)
    if (!el) return
    scrollingRef.current = true
    setActive(id)
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'
    const canScrollInternally = root.scrollHeight > root.clientHeight + 1
    if (canScrollInternally) {
      const rootRect = root.getBoundingClientRect()
      const elRect = el.getBoundingClientRect()
      const nextTop = root.scrollTop + (elRect.top - rootRect.top) - 12
      root.scrollTo({ top: Math.max(0, nextTop), behavior })
    } else {
      // Stacked / auto-height windows scroll with the page instead.
      el.scrollIntoView({ behavior, block: 'start' })
    }
    window.setTimeout(() => {
      scrollingRef.current = false
    }, reducedMotion ? 50 : 520)
  }

  useEffect(() => {
    if (presentation === 'mobile') return
    const root = mainRef.current
    if (!root) return

    const nodes = root.querySelectorAll<HTMLElement>('[data-about-section]')
    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollingRef.current) return
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const next = visible?.target.getAttribute(
          'data-about-section',
        ) as AboutSectionId | null
        if (next) setActive(next)
      },
      { root, threshold: [0.25, 0.45, 0.65], rootMargin: '-6% 0px -42% 0px' },
    )

    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [presentation])

  if (presentation === 'mobile') {
    return (
      <Window
        id="about"
        bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      >
        <MobileAboutApp />
      </Window>
    )
  }

  const sidebar = (
    <div className="about-sidebar-inner">
      <div className="about-identity">
        <div className="about-avatar">
          <img
            src={profileDark}
            alt={`${site.name} — profile`}
            className="profile-photo about-avatar-img about-avatar-img--dark"
          />
          <img
            src={profileLight}
            alt=""
            aria-hidden
            className="profile-photo about-avatar-img about-avatar-img--light"
          />
        </div>
        <div className="about-identity-copy">
          <p className="about-identity-name">{site.name}</p>
          <p className="about-identity-role">{site.role}</p>
          <p className="about-identity-status">
            <span className="about-status-dot" aria-hidden />
            {site.status}
          </p>
        </div>
      </div>

      <nav className="about-nav" aria-label="About sections">
        {aboutNav.map((item) => {
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              aria-current={isActive ? 'true' : undefined}
              className={`about-nav-item ${isActive ? 'about-nav-item--active' : ''}`}
            >
              <FontAwesomeIcon icon={item.icon} className="about-nav-icon" />
              <span className="about-nav-label">{item.label}</span>
              <span className="about-nav-label-short">{item.shortLabel}</span>
            </button>
          )
        })}
      </nav>

      <div className="about-sidebar-meta">
        <div className="about-meta-row">
          <FontAwesomeIcon icon={faLocationDot} className="about-meta-icon" />
          <span>{site.locationShort}</span>
        </div>
        <div className="about-meta-row">
          <FontAwesomeIcon icon={faLanguage} className="about-meta-icon" />
          <span>{aboutLanguages}</span>
        </div>
        <div className="about-sidebar-actions">
          <button
            type="button"
            className="about-contact-btn"
            onClick={() => openApp('resume')}
          >
            <FontAwesomeIcon icon={faFileLines} />
            Resume
          </button>
          <button
            type="button"
            className="about-contact-btn about-contact-btn--accent"
            onClick={() => openApp('contact')}
          >
            <FontAwesomeIcon icon={faEnvelope} />
            Contact
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <Window
      id="about"
      sidebar={sidebar}
      sidebarClassName="about-sidebar"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
    >
      <div ref={mainRef} className="about-main scrollbar-thin">
        <div className="about-main-inner">
          <SectionBlock id="overview">
            <SectionHeader eyebrow={aboutEyebrow} title={aboutHeading} />
            <p className="about-lead">{aboutIntro}</p>
            <p className="about-body">{aboutApproach}</p>

            <div className="about-highlights" aria-label="Highlights">
              {aboutHighlights.map((item) => (
                <div key={item.id} className="about-highlight">
                  <p className="about-highlight-value">{item.value}</p>
                  <p className="about-highlight-label">{item.label}</p>
                </div>
              ))}
            </div>
          </SectionBlock>

          <SectionBlock id="profile" delay={0.04}>
            <SectionHeader
              title="Professional Profile"
              description="Backend services, product interfaces, and the systems I have worked on."
            />
            <div className="about-bio">
              {aboutBio.map((paragraph, index) => (
                <p key={index} className="about-body">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="about-profile-grid">
              <div className="about-panel">
                <p className="about-panel-label">
                  <FontAwesomeIcon icon={faBriefcase} />
                  Focus
                </p>
                <ul className="about-focus-list">
                  {focusAreas.map((area) => (
                    <li key={area.id}>
                      <button
                        type="button"
                        className="about-focus-link"
                        onClick={() => openApp(area.appId)}
                      >
                        <span className="about-focus-title">{area.title}</span>
                        <span className="about-focus-note">{area.note}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="about-panel">
                <p className="about-panel-label">
                  <FontAwesomeIcon icon={faGraduationCap} />
                  Education
                </p>
                <ul className="about-edu-list">
                  {education.map((item) => (
                    <li key={item.school}>
                      <p className="about-edu-degree">{item.degree}</p>
                      <p className="about-edu-school">{item.school}</p>
                      <p className="about-edu-period">{item.period}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionBlock>

          <SectionBlock id="journey" delay={0.06}>
            <SectionHeader
              title="Career Journey"
              description="Verified roles and periods — full detail lives in Experience."
            />
            <ol className="about-timeline about-timeline--compact">
              {experience.map((item) => (
                <li key={item.id} className="about-timeline-item">
                  <span className="about-timeline-dot" aria-hidden />
                  <div className="about-timeline-card about-timeline-card--compact">
                    <div className="about-timeline-top">
                      <div>
                        <h4 className="about-timeline-role">{item.position}</h4>
                        <p className="about-timeline-company">{item.company}</p>
                      </div>
                      <p className="about-timeline-period">{item.period}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <AppJump
              appId="experience"
              label="Open Experience"
              onOpen={openApp}
            />
          </SectionBlock>

          <SectionBlock id="expertise" delay={0.08}>
            <SectionHeader
              title="Technical Expertise"
              description="A snapshot of technologies used across roles and public projects."
            />
            <div className="about-expertise-grid about-expertise-grid--teaser">
              {aboutExpertise.slice(0, 4).map((category) => (
                <div key={category.id} className="about-expertise-group">
                  <h4 className="about-expertise-title">{category.title}</h4>
                  <div className="about-chip-row">
                    {category.skills.slice(0, 5).map((skill) => (
                      <span key={skill} className="about-chip about-chip--tech">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <AppJump
              appId="skills"
              label="Open Tech Stack"
              onOpen={openApp}
            />
          </SectionBlock>

          <SectionBlock id="interests" delay={0.1}>
            <SectionHeader
              title="Interests & Approach"
              description="The kinds of systems I like working on, and how I approach the code."
            />
            <p className="about-body">{aboutPhilosophy}</p>
            {aboutInterests.length > 0 ? (
              <div className="about-interests">
                {aboutInterests.map((interest) => (
                  <div key={interest.id} className="about-interest">
                    <span className="about-interest-icon" aria-hidden>
                      <FontAwesomeIcon icon={interest.icon} />
                    </span>
                    <span className="about-interest-label">{interest.label}</span>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="about-sidebar-actions about-cta-row">
              <button
                type="button"
                className="about-contact-btn"
                onClick={() => openApp('projects')}
              >
                View projects
              </button>
              <button
                type="button"
                className="about-contact-btn about-contact-btn--accent"
                onClick={() => openApp('contact')}
              >
                <FontAwesomeIcon icon={faEnvelope} />
                Get in touch
              </button>
            </div>
          </SectionBlock>
        </div>
      </div>
    </Window>
  )
}
