import {
  faEnvelope,
  faFileLines,
  faGraduationCap,
  faLanguage,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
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

/** Smartphone-native About Me layout — reuses existing about/site/experience data. */
export default function MobileAboutApp() {
  const { openApp } = useWindowManager()

  return (
    <MobileAppScroll aria-label="About Me">
      <header className="os-mapp-hero">
        <div className="os-mapp-avatar">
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
        <div className="os-mapp-hero-copy">
          <h2 className="os-mapp-name">{site.name}</h2>
          <p className="os-mapp-role">{site.role}</p>
          <p className="os-mapp-status">
            <span className="os-mapp-status-dot" aria-hidden />
            {site.status}
          </p>
        </div>
      </header>

      <div className="os-mapp-meta-row" aria-label="Location and languages">
        <span className="os-mapp-meta">
          <FontAwesomeIcon icon={faLocationDot} aria-hidden />
          {site.locationShort}
        </span>
        <span className="os-mapp-meta">
          <FontAwesomeIcon icon={faLanguage} aria-hidden />
          {aboutLanguages}
        </span>
      </div>

      <MobileAppSection>
        <p className="os-mapp-lead">{aboutIntro}</p>
        <div className="os-mapp-highlights" aria-label="Highlights">
          {aboutHighlights.map((item) => (
            <div key={item.id} className="os-mapp-highlight">
              <p className="os-mapp-highlight-value">{item.value}</p>
              <p className="os-mapp-highlight-label">{item.label}</p>
            </div>
          ))}
        </div>
      </MobileAppSection>

      <MobileAppSection title="Professional background">
        {aboutBio.map((paragraph, index) => (
          <p key={index} className="os-mapp-body">
            {paragraph}
          </p>
        ))}
      </MobileAppSection>

      <MobileAppSection title="Technical focus">
        <ul className="os-mapp-plain-list">
          {focusAreas.map((area) => (
            <li key={area.id}>
              <button
                type="button"
                className="os-mapp-focus-link"
                onClick={() => openApp('projects')}
              >
                <span className="os-mapp-focus-title">{area.title}</span>
                <span className="os-mapp-focus-note">{area.note}</span>
              </button>
            </li>
          ))}
        </ul>
      </MobileAppSection>

      <MobileAppSection title="Development interests">
        {aboutInterests.length > 0 ? (
          <div className="os-mapp-chip-row">
            {aboutInterests.map((interest) => (
              <span key={interest.id} className="os-mapp-chip">
                <FontAwesomeIcon icon={interest.icon} aria-hidden />
                {interest.label}
              </span>
            ))}
          </div>
        ) : (
          <p className="os-mapp-body">Personal interests will be added here.</p>
        )}
      </MobileAppSection>

      <MobileAppSection
        title="Approach"
        description="How I ship and collaborate."
      >
        <p className="os-mapp-body">{aboutApproach}</p>
        <div className="os-mapp-expertise-preview">
          {aboutExpertise.slice(0, 3).map((category) => (
            <div key={category.id} className="os-mapp-expertise-group">
              <h3 className="os-mapp-expertise-title">{category.title}</h3>
              <div className="os-mapp-chip-row">
                {category.skills.slice(0, 4).map((skill) => (
                  <span key={skill} className="os-mapp-chip os-mapp-chip--quiet">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <MobileAppJumpRow>
          <MobileAppJump appId="skills" label="Tech Stack" />
        </MobileAppJumpRow>
      </MobileAppSection>

      <MobileAppSection title="Career snapshot">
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
