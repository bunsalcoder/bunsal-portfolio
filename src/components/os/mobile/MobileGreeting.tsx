import { site } from '../../../data/site'

export default function MobileGreeting() {
  return (
    <div className="os-mobile-greeting" aria-label="Greeting">
      <h1 className="os-mobile-greeting-title">Hello, I&apos;m {site.name}.</h1>
      <p className="os-mobile-greeting-role">{site.role}</p>
      <p className="os-mobile-greeting-desc">{site.tagline}</p>
    </div>
  )
}
