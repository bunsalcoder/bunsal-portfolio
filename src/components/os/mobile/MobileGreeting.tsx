import { site } from '../../../data/site'

export default function MobileGreeting() {
  return (
    <div className="os-mobile-greeting" aria-label="Greeting">
      <p className="os-mobile-greeting-title">Hello, I&apos;m {site.name}.</p>
      <p className="os-mobile-greeting-role">Full-Stack Developer</p>
    </div>
  )
}
