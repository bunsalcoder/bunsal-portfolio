export default function DesktopGreeting() {
  return (
    <div className="os-layer-desktop-chrome pointer-events-none absolute inset-0 flex items-center justify-center px-6 max-lg:hidden">
      <div className="max-w-xl -translate-y-8 text-center">
        <p className="type-hero text-balance text-text-primary [text-shadow:0_1px_24px_color-mix(in_srgb,var(--desktop-bg)_55%,transparent)]">
          Hello, I&apos;m Bunsal.
        </p>
        <p className="type-section mt-3 text-accent-primary">
          Full-Stack Developer
        </p>
        <p className="type-description mx-auto mt-3 max-w-md text-pretty text-text-muted">
          Building modern digital experiences through thoughtful engineering and
          design.
        </p>
      </div>
    </div>
  )
}
