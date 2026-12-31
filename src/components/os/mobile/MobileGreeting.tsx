import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import profileDark from '../../../assets/profile.jpg'
import profileLight from '../../../assets/profile-light.jpg'
import { site } from '../../../data/site'

export default function MobileGreeting() {
  return (
    <div className="os-mobile-greeting" aria-label="Greeting">
      <div className="os-mobile-greeting-avatar-row">
        <div className="os-mobile-greeting-avatar">
          <img
            src={profileDark}
            alt=""
            aria-hidden
            className="profile-photo os-mobile-greeting-img os-mobile-greeting-img--dark"
          />
          <img
            src={profileLight}
            alt=""
            aria-hidden
            className="profile-photo os-mobile-greeting-img os-mobile-greeting-img--light"
          />
          <span className="os-mobile-greeting-badge" aria-hidden>
            <FontAwesomeIcon icon={faCircleCheck} />
          </span>
        </div>
      </div>
      <h1 className="os-mobile-greeting-title">
        Hello, I&apos;m {site.name}.
      </h1>
      <p className="os-mobile-greeting-role">
        {site.role} · {site.locationShort}
      </p>
    </div>
  )
}
