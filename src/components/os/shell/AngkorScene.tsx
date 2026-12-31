import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { publicUrl } from '../../../os/publicUrl'

/** Small deterministic PRNG so layouts are stable across renders. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DARK_SRC = publicUrl('/wallpapers/generated/angkor-dawn-dark.jpg')
const LIGHT_SRC = publicUrl('/wallpapers/generated/angkor-dawn-light.jpg')
const TEMPLE_MASK_LIGHT = publicUrl(
  '/wallpapers/generated/angkor-dawn-light-temple-mask.png',
)
const TEMPLE_MASK_DARK = publicUrl(
  '/wallpapers/generated/angkor-dawn-dark-temple-mask.png',
)

type Star = {
  x: number
  y: number
  size: number
  delay: number
  dur: number
  hue: number
}

function makeStars(): Star[] {
  const r = mulberry32(7)
  return Array.from({ length: 120 }, () => ({
    x: r() * 100,
    y: r() * 62,
    size: 0.8 + r() * r() * 3.2,
    delay: r() * 8,
    dur: 2.5 + r() * 5,
    hue: [210, 220, 45, 330, 195][Math.floor(r() * 5)],
  }))
}

function makeConstellation() {
  const r = mulberry32(31)
  const nodes = Array.from({ length: 17 }, () => ({
    x: 6 + r() * 88,
    y: 5 + r() * 38,
    delay: r() * 6,
  }))
  const lines: { x1: number; y1: number; x2: number; y2: number; d: number }[] =
    []
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, (a.y - b.y) * 1.6) }))
      .filter((o) => o.j > i && o.d < 26)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach((o) =>
        lines.push({ x1: a.x, y1: a.y, x2: o.b.x, y2: o.b.y, d: a.delay }),
      )
  })
  return { nodes, lines }
}

function makeFireflies() {
  const r = mulberry32(99)
  return Array.from({ length: 16 }, () => ({
    x: 8 + r() * 86,
    y: 4 + r() * 24,
    delay: r() * 10,
    dur: 7 + r() * 9,
    dx: (r() - 0.5) * 90,
    dy: -20 - r() * 50,
  }))
}

function makeMotes() {
  const r = mulberry32(21)
  return Array.from({ length: 34 }, () => ({
    x: r() * 100,
    y: 10 + r() * 80,
    size: 2 + r() * 4,
    delay: r() * 14,
    dur: 12 + r() * 14,
  }))
}

const CLOUDS = [
  { top: 6, w: 46, h: 15, dur: 150, delay: -20, o: 0.85 },
  { top: 19, w: 34, h: 11, dur: 115, delay: -70, o: 0.7 },
  { top: 31, w: 52, h: 13, dur: 185, delay: -120, o: 0.6 },
  { top: 12, w: 28, h: 9, dur: 95, delay: -40, o: 0.65 },
  { top: 40, w: 40, h: 10, dur: 140, delay: -90, o: 0.5 },
]

const BIRDS = [
  { top: 16, delay: 2, dur: 34, scale: 1 },
  { top: 24, delay: 15, dur: 42, scale: 0.7 },
  { top: 10, delay: 28, dur: 38, scale: 0.85 },
]



/**
 * Animated Angkor wallpaper. Day and night scenes stay mounted and cross-fade
 * on theme change: the moon sets while the sun rises (and the reverse), stars
 * give way to clouds, sun rays and birds. Pointer movement adds gentle parallax.
 */
export default function AngkorScene({
  night,
  animate,
}: {
  night: boolean
  animate: boolean
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stars = useMemo(() => makeStars(), [])
  const constellation = useMemo(() => makeConstellation(), [])
  const fireflies = useMemo(() => makeFireflies(), [])
  const motes = useMemo(() => makeMotes(), [])

  useEffect(() => {
    const el = rootRef.current
    if (!el || !animate) return
    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const tick = () => {
      cx += (tx - cx) * 0.05
      cy += (ty - cy) * 0.05
      el.style.setProperty('--px', cx.toFixed(4))
      el.style.setProperty('--py', cy.toFixed(4))
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [animate])

  return (
    <div
      ref={rootRef}
      className={`os-angkor${night ? ' os-angkor--night' : ' os-angkor--day'}${
        animate ? ' os-angkor--animated' : ''
      }`}
    >
      {/* Painted scenes (slow push-in + parallax). */}
      <div className="os-angkor-stage">
        <div
          className="os-angkor-img os-angkor-img--light"
          style={{ backgroundImage: `url(${LIGHT_SRC})` }}
        />
        <div
          className="os-angkor-img os-angkor-img--dark"
          style={{ backgroundImage: `url(${DARK_SRC})` }}
        />
      </div>

      {/* ---------- Night ---------- */}
      <div className="os-angkor-night">
        <div className="os-angkor-milky" />
        <div className="os-angkor-aurora os-angkor-aurora--a" />
        <div className="os-angkor-aurora os-angkor-aurora--b" />

        <div className="os-angkor-layer os-angkor-layer--stars">
          {stars.map((s, i) => (
            <span
              key={i}
              className="os-angkor-star"
              style={
                {
                  left: `${s.x}%`,
                  top: `${s.y}%`,
                  width: s.size,
                  height: s.size,
                  '--d': `${s.delay}s`,
                  '--t': `${s.dur}s`,
                  '--c': `hsl(${s.hue} 90% 85%)`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className="os-angkor-layer os-angkor-layer--net">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="os-angkor-net"
          >
            {constellation.lines.map((l, i) => (
              <line
                key={i}
                x1={l.x1}
                y1={l.y1}
                x2={l.x2}
                y2={l.y2}
                style={{ '--d': `${l.d}s` } as CSSProperties}
              />
            ))}
          </svg>
          {constellation.nodes.map((n, i) => (
            <span
              key={i}
              className="os-angkor-node"
              style={
                {
                  left: `${n.x}%`,
                  top: `${n.y}%`,
                  '--d': `${n.delay}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <span className="os-angkor-shoot os-angkor-shoot--a" />
        <span className="os-angkor-shoot os-angkor-shoot--b" />
        <span className="os-angkor-shoot os-angkor-shoot--c" />

        {/* Same anchor as the sun: crowning the central tower. */}
        <div className="os-angkor-stage os-angkor-stage--moon">
          <div className="os-angkor-cover">
            <div className="os-angkor-moonpos">
              <div className="os-angkor-moon" />
            </div>
          </div>
        </div>

        <div className="os-angkor-layer os-angkor-layer--fireflies">
          {fireflies.map((f, i) => (
            <span
              key={i}
              className="os-angkor-firefly"
              style={
                {
                  left: `${f.x}%`,
                  bottom: `${f.y}%`,
                  '--d': `${f.delay}s`,
                  '--t': `${f.dur}s`,
                  '--dx': `${f.dx}px`,
                  '--dy': `${f.dy}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* ---------- Day ---------- */}
      <div className="os-angkor-day">
        {/* Anchored to the painted image so the sun crowns the central tower. */}
        <div className="os-angkor-stage os-angkor-stage--sun">
          <div className="os-angkor-cover">
            <div className="os-angkor-sun">
              <div className="os-angkor-rays" />
              <div className="os-angkor-sun-core" />
            </div>
          </div>
        </div>

        {CLOUDS.map((c, i) => (
          <div
            key={i}
            className="os-angkor-cloud"
            style={
              {
                top: `${c.top}%`,
                width: `${c.w}vw`,
                height: `${c.h}vh`,
                opacity: c.o,
                '--t': `${c.dur}s`,
                '--d': `${c.delay}s`,
              } as CSSProperties
            }
          />
        ))}

        {BIRDS.map((b, i) => (
          <div
            key={i}
            className="os-angkor-birds"
            style={
              {
                top: `${b.top}%`,
                '--t': `${b.dur}s`,
                '--d': `${b.delay}s`,
                '--s': b.scale,
              } as CSSProperties
            }
          >
            {[0, 1, 2, 3, 4].map((k) => (
              <svg
                key={k}
                viewBox="0 0 24 10"
                className="os-angkor-bird"
                style={
                  {
                    left: `${k * 22 + (k % 2) * 6}px`,
                    top: `${(k % 3) * 9 - 6}px`,
                    '--f': `${0.5 + k * 0.07}s`,
                  } as CSSProperties
                }
              >
                <path d="M1 7 Q6 0 12 6 Q18 0 23 7" />
              </svg>
            ))}
          </div>
        ))}

        <div className="os-angkor-layer os-angkor-layer--motes">
          {motes.map((m, i) => (
            <span
              key={i}
              className="os-angkor-mote"
              style={
                {
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  width: m.size,
                  height: m.size,
                  '--d': `${m.delay}s`,
                  '--t': `${m.dur}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Temple silhouette redrawn above the sun so it sits in front of it. */}
      <div className="os-angkor-stage os-angkor-stage--front">
        <div
          className="os-angkor-temple os-angkor-temple--light"
          style={
            {
              backgroundImage: `url(${LIGHT_SRC})`,
              WebkitMaskImage: `url(${TEMPLE_MASK_LIGHT})`,
              maskImage: `url(${TEMPLE_MASK_LIGHT})`,
            } as CSSProperties
          }
        />
        <div
          className="os-angkor-temple os-angkor-temple--dark"
          style={
            {
              backgroundImage: `url(${DARK_SRC})`,
              WebkitMaskImage: `url(${TEMPLE_MASK_DARK})`,
              maskImage: `url(${TEMPLE_MASK_DARK})`,
            } as CSSProperties
          }
        />
      </div>

      {/* ---------- Both ---------- */}
      <div className="os-angkor-glow" />
      <div className="os-angkor-mist os-angkor-mist--a" />
      <div className="os-angkor-mist os-angkor-mist--b" />
      <div className="os-angkor-water" />
      <div className="os-wallpaper-photo-veil absolute inset-0" />
    </div>
  )
}
