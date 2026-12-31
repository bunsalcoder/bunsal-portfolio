import {
  faEnvelope,
  faFileLines,
  faGraduationCap,
  faLanguage,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import profileDark from '../../../../assets/profile.jpg'
import profileLight from '../../../../assets/profile-light.jpg'
import {
  aboutApproach,
  aboutBio,
  aboutExpertise,
  aboutHighlights,
  aboutInterests,
  aboutIntro,
  aboutLanguages,
  aboutPhilosophy,
} from '../../../../data/about'
import { experience } from '../../../../data/experience'
import { education, focusAreas, site } from '../../../../data/site'
import { useWindowManager } from '../../../../os/WindowManagerContext'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
  MobileAppSection,
} from './MobileAppChrome'

type MobileAboutTab = 'overview' | 'profile' | 'career' | 'skills'

const TABS: { id: MobileAboutTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'profile', label: 'Profile' },
  { id: 'career', label: 'Career' },
  { id: 'skills', label: 'Skills' },
]

/** iOS 26 About Me layout — centered Liquid Glass profile card, 3-column stat tiles, segmented pill bar & grouped cards. */
export default function MobileAboutApp() {
  const { openApp } = useWindowManager()
  const [tab, setTab] = useState<MobileAboutTab>('overview')

  return (
    <MobileAppScroll aria-label="About Me" className="os-mapp-about-ios">
      <header className="os-mapp-hero os-mapp-hero--centered">
        <div className="os-mapp-avatar os-mapp-avatar--lg">
          <img
            src={profileDark}
            alt={`${site.name} — profile`}
            className="profile-photo os-mapp-avatar-img os-mapp-avatar-img--dark"
          />
          <img
            src={profileLight}
            alt=""
            aria-hidden
            className="profile-photo os-mapp-avatar-img os-mapp-avatar-img--light"
          />
        </div>
        <div className="os-mapp-hero-copy os-mapp-hero-copy--centered">
          <h2 className="os-mapp-name">{site.name}</h2>
          <p className="os-mapp-role">{site.role}</p>
          <p className="os-mapp-status">
            <span className="os-mapp-status-dot" aria-hidden />
            {site.status}
          </p>
        </div>

        <div className="os-mapp-meta-row os-mapp-meta-row--centered" aria-label="Location and languages">
          <span className="os-mapp-meta">
            <FontAwesomeIcon icon={faLocationDot} aria-hidden />
            {site.locationShort}
          </span>
          <span className="os-mapp-meta">
            <FontAwesomeIcon icon={faLanguage} aria-hidden />
            {aboutLanguages}
          </span>
        </div>

        <div className="os-mapp-highlights os-mapp-highlights--trio" aria-label="Highlights">
          {aboutHighlights.map((item) => (
            <div key={item.id} className="os-mapp-highlight">
              <p className="os-mapp-highlight-value">{item.value}</p>
              <p className="os-mapp-highlight-label">{item.label}</p>
            </div>
          ))}
        </div>
      </header>

      <div className="os-mapp-segmented" role="tablist" aria-label="About sections">
        {TABS.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`os-mapp-segmented-btn${active ? ' os-mapp-segmented-btn--active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {(tab === 'overview' || tab === 'profile') && (
        <MobileAppSection title="Overview">
          <p className="os-mapp-lead">{aboutIntro}</p>
          {aboutBio.map((paragraph, index) => (
            <p key={index} className="os-mapp-body">
              {paragraph}
            </p>
          ))}
        </MobileAppSection>
      )}

      {(tab === 'overview' || tab === 'profile') && (
        <MobileAppSection title="Focus Areas">
          <ul className="os-mapp-plain-list">
            {focusAreas.map((area) => (
              <li key={area.id}>
                <button
                  type="button"
                  className="os-mapp-focus-link"
                  onClick={() => openApp(area.appId)}
                >
                  <span className="os-mapp-focus-title">{area.title}</span>
                  <span className="os-mapp-focus-note">{area.note}</span>
                </button>
              </li>
            ))}
          </ul>
        </MobileAppSection>
      )}

      {(tab === 'overview' || tab === 'skills') && (
        <MobileAppSection
          title="Technical Expertise"
          description="How I approach the work and stack."
        >
          <p className="os-mapp-body">{aboutApproach}</p>
          <p className="os-mapp-body">{aboutPhilosophy}</p>
          <div className="os-mapp-expertise-preview">
            {aboutExpertise.slice(0, 4).map((category) => (
              <div key={category.id} className="os-mapp-expertise-group">
                <h3 className="os-mapp-expertise-title">{category.title}</h3>
                <div className="os-mapp-chip-row">
                  {category.skills.slice(0, 5).map((skill) => (
                    <span key={skill} className="os-mapp-chip os-mapp-chip--quiet">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {aboutInterests.length > 0 ? (
            <div className="os-mapp-chip-row">
              {aboutInterests.map((interest) => (
                <span key={interest.id} className="os-mapp-chip">
                  <FontAwesomeIcon icon={interest.icon} aria-hidden />
                  {interest.label}
                </span>
              ))}
            </div>
          ) : null}
          <MobileAppJumpRow>
            <MobileAppJump appId="skills" label="Tech Stack" />
          </MobileAppJumpRow>
        </MobileAppSection>
      )}

      {(tab === 'overview' || tab === 'career') && (
        <>
          <MobileAppSection title="Career Snapshot">
            <ol className="os-mapp-timeline">
              {experience.map((item) => (
                <li key={item.id} className="os-mapp-timeline-item">
                  <span className="os-mapp-timeline-dot" aria-hidden />
                  <div>
                    <p className="os-mapp-timeline-role">{item.position}</p>
                    <p className="os-mapp-timeline-company">{item.company}</p>
                    <p className="os-mapp-timeline-period">{item.period}</p>
                  </div>
                </li>
              ))}
            </ol>
            <MobileAppJumpRow>
              <MobileAppJump appId="experience" label="Experience" />
              <MobileAppJump appId="resume" label="Resume" />
            </MobileAppJumpRow>
          </MobileAppSection>

          <MobileAppSection title="Education">
            <ul className="os-mapp-plain-list">
              {education.map((item) => (
                <li key={item.school} className="os-mapp-edu">
                  <p className="os-mapp-edu-degree">
                    <FontAwesomeIcon icon={faGraduationCap} aria-hidden />
                    {item.degree}
                  </p>
                  <p className="os-mapp-edu-school">{item.school}</p>
                  <p className="os-mapp-edu-period">{item.period}</p>
                </li>
              ))}
            </ul>
          </MobileAppSection>
        </>
      )}

      <div className="os-mapp-cta-row">
        <button
          type="button"
          className="os-mapp-cta"
          onClick={() => openApp('projects')}
        >
          Projects
        </button>
        <button
          type="button"
          className="os-mapp-cta os-mapp-cta--accent"
          onClick={() => openApp('contact')}
        >
          <FontAwesomeIcon icon={faEnvelope} aria-hidden />
          Contact
        </button>
        <button
          type="button"
          className="os-mapp-cta"
          onClick={() => openApp('resume')}
        >
          <FontAwesomeIcon icon={faFileLines} aria-hidden />
          Resume
        </button>
      </div>
    </MobileAppScroll>
  )
}
