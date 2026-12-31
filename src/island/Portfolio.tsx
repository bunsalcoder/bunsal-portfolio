import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Clock3, FileText, Mail, MapPin, Menu, Minus, Mouse, Orbit, Plus, RotateCcw, X } from 'lucide-react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faGithub, faLinkedinIn } from '@fortawesome/free-brands-svg-icons'
import { site } from '../data/site'
import { chapters, islandWidths } from './chapters'
import type { createScene } from './scene'
import { Sky } from './Sky'
import ThemeToggle from './ThemeToggle'
import './portfolio.css'
import './landmarks.css'

const Details = lazy(() => import('./Details'))
const time = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Phnom_Penh', hour: 'numeric', minute: '2-digit',
})

function LocalTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return <time title="Phnom Penh time"><Clock3 size={16} />{time.format(now)} ICT</time>
}

const greetings = [
  { chapter: 0, text: `Hi, I’m ${site.name}!` },
  { chapter: 1, text: `I build apps in ${site.locationShort}.` },
  { chapter: 3, text: 'I built Rean to teach Git.' },
  { chapter: 4, text: 'I make multiplayer games.' },
  { chapter: 6, text: 'Have a project? Let’s talk!' },
]

function HostSpeech({ chapter }: { chapter: number }) {
  const [message, setMessage] = useState('')
  useEffect(() => {
    let index = Math.max(0, greetings.findIndex(item => item.chapter === chapter))
    let timer = window.setTimeout(speak, 1600)
    function speak() {
      setMessage(greetings[index].text)
      index = (index + 1) % greetings.length
      timer = window.setTimeout(() => {
        setMessage('')
        timer = window.setTimeout(speak, 3500)
      }, 4400)
    }
    return () => window.clearTimeout(timer)
  }, [chapter])
  return message && <span>{message}</span>
}

export default function Portfolio() {
  const [chapter, setChapter] = useState(0)
  const [panel, setPanel] = useState<number | null>(null)
  const [project, setProject] = useState(0)
  const [orbit, setOrbit] = useState(false)
  const [night, setNight] = useState(() => localStorage.getItem('island-theme') === 'night')
  const [themeSwitching, setThemeSwitching] = useState(false)
  const [status, setStatus] = useState<'loading' | 'live' | 'still'>('loading')
  const canvas = useRef<HTMLCanvasElement>(null)
  const shell = useRef<HTMLElement>(null)
  const themeTimer = useRef(0)
  const pins = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLElement>(null)
  const banner = useRef<HTMLButtonElement>(null)
  const speech = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof createScene> | null>(null)
  const swipe = useRef([0, 0])
  const current = chapters[chapter]
  const wide = !orbit && !!islandWidths[chapter]
  const view = { chapter, night, orbit, paused: panel !== null }
  function visit(i: number) {
    setOrbit(false)
    setPanel(null)
    setChapter((i + chapters.length) % chapters.length)
  }
  function showDetails(i: number) {
    setProject(i === 3 && chapter === 3 ? controller.current?.currentProject() ?? 0 : 0)
    setPanel(i)
  }
  function choose(i: number) {
    if (chapter === i && i && !orbit) showDetails(i)
    else visit(i)
  }
  const select = useRef(choose)
  useEffect(() => {
    select.current = choose
    controller.current?.update(view, intro.current, banner.current)
  })
  useEffect(() => {
    let cancelled = false
    const element = canvas.current!
    const fallback = () => {
      controller.current?.dispose()
      controller.current = null
      setStatus('still')
      setOrbit(false)
    }
    element.addEventListener('webglcontextlost', fallback)
    import('./scene').then(({ createScene }) => {
      if (cancelled) return
      controller.current = createScene(element, {
        pins: Array.from(pins.current!.children) as HTMLElement[],
        speech: speech.current!,
        marker: marker.current!,
      }, i => select.current(i))
      setStatus('live')
    }).catch(() => { if (!cancelled) fallback() })
    return () => {
      cancelled = true
      element.removeEventListener('webglcontextlost', fallback)
      controller.current?.dispose()
      controller.current = null
    }
  }, [])
  useEffect(() => {
    localStorage.setItem('island-theme', night ? 'night' : 'day')
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#112642' : '#bce8ff')
  }, [night])
  useEffect(() => {
    let scrolled = 0
    let lastScroll = 0
    const wheel = (e: WheelEvent) => {
      if (orbit || panel !== null || e.ctrlKey) return
      const now = performance.now()
      if (now - lastScroll > 185) scrolled = 0
      lastScroll = now
      scrolled += e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      if (Math.abs(scrolled) >= 40) {
        const step = Math.sign(scrolled)
        setChapter(i => (i + step + chapters.length) % chapters.length)
        scrolled = NaN // Ignore momentum until the next gesture.
      }
    }
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPanel(p => p === 0 ? null : 0)
      }
      if (panel !== null) return
      if (e.key === 'Escape') setOrbit(false)
      if (orbit || e.metaKey || e.ctrlKey || e.altKey) return
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        const step = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1
        setChapter(i => (i + step + chapters.length) % chapters.length)
      }
      if (e.key === 'Home') setChapter(0)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('wheel', wheel)
    }
  }, [panel, orbit])

  function toggleNight(event: { clientX: number; clientY: number }) {
    const root = shell.current
    const x = event.clientX || root?.getBoundingClientRect().right || window.innerWidth - 48
    const y = event.clientY || 42
    document.documentElement.style.setProperty('--theme-origin-x', `${x}px`)
    document.documentElement.style.setProperty('--theme-origin-y', `${y}px`)
    if (root) {
      root.style.setProperty('--theme-origin-x', `${x}px`)
      root.style.setProperty('--theme-origin-y', `${y}px`)
      void root.offsetWidth
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    window.clearTimeout(themeTimer.current)
    setThemeSwitching(!reduced)
    if (!reduced) {
      themeTimer.current = window.setTimeout(() => setThemeSwitching(false), 1160)
    }
    setNight(value => !value)
  }
  return <main ref={shell} className={`portfolio ${night ? 'night' : ''} ${orbit ? 'orbit' : ''} ${themeSwitching ? 'theme-switching' : ''}`}
    onTouchStart={e => { swipe.current = [e.touches[0].clientX, e.touches[0].clientY] }}
    onTouchEnd={e => {
      if (panel !== null || orbit || e.touches.length) return
      const dx = swipe.current[0] - e.changedTouches[0].clientX
      const dy = swipe.current[1] - e.changedTouches[0].clientY
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 55) visit(chapter + Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy))
    }}>
    <div className="sky-stack" aria-hidden="true">
      <div className="sky-layer sky-layer--day"><Sky idPrefix="sky-day" /></div>
      <div className="sky-layer sky-layer--night"><Sky idPrefix="sky-night" /></div>
    </div>
    <div className={`island-stage ${status}${wide ? ' wide' : ''}`}>
      <canvas ref={canvas} aria-label="Interactive island with six portfolio landmarks" />
      {status !== 'live' ? <div className="island-still-night" aria-hidden="true" /> : null}
      <div className="roof-marker" ref={marker} aria-hidden="true" style={{ '--place': current.color } as CSSProperties}/>
      <div className="host-speech" ref={speech} aria-hidden="true">
        {status === 'live' && !orbit && panel === null && (!chapter || wide) &&
          <HostSpeech key={chapter} chapter={chapter} />}
      </div>
      <div className="map-pins" hidden={!!chapter || orbit} ref={pins}>
        {chapters.slice(1).map(({ label, icon: Icon }, i) =>
          <button key={label} className="pin" onClick={() => visit(i + 1)} aria-label={`Visit ${label}`}
            title={chapters[i + 1].place} style={{ '--place': chapters[i + 1].color } as CSSProperties}
            onPointerEnter={() => controller.current?.highlight(i + 1)}
            onPointerLeave={() => controller.current?.highlight(0)}
            onFocus={() => controller.current?.highlight(i + 1)}
            onBlur={() => controller.current?.highlight(0)}>
            <Icon size={16} strokeWidth={2.45}/><span>{label}</span>
          </button>)}
      </div>
    </div>
    {chapter !== 0 && !orbit && <button ref={banner} key={current.place} className="place-banner"
      aria-label={`Explore ${current.place}`} onClick={() => showDetails(chapter)}
      style={{ '--place': current.color } as CSSProperties}>
      <span><current.icon aria-hidden="true"/>{current.place}<ArrowUpRight aria-hidden="true"/></span>
    </button>}
    <header className="topbar">
      <button className="brand" onClick={() => visit(0)} aria-label="Bunsal home">
        <svg width="42" height="42" viewBox="0 0 44 44" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M5 11a8 8 0 0 1 8-8h12a11 11 0 0 1 8 18.55A10.5 10.5 0 0 1 28 41H13a8 8 0 0 1-8-8zm10 0v7h9a3.5 3.5 0 1 0 0-7zm0 15v7h12a3.5 3.5 0 1 0 0-7z" />
        </svg>{site.name}
      </button>
      <nav className="glass" aria-label="Tour">
        {chapters.map(({ label }, i) => <button key={label} aria-current={chapter === i ? 'page' : undefined}
          onClick={() => choose(i)}>{label}</button>)}
      </nav>
      <div className="tools">
        <button className="glass round" onClick={toggleNight} aria-label={night ? 'Switch To Day' : 'Switch To Night'}>
          <ThemeToggle night={night} />
        </button>
        <button className="menu" onClick={() => setPanel(0)} title="Menu and search (⌘/Ctrl K)">Menu <Menu size={18}/></button>
      </div>
    </header>
    {!orbit && <section ref={intro} className={`intro ${chapter ? 'chapter' : 'home'}`} key={chapter} aria-live="polite">
      {!chapter ? <>
        <div className="status glass"><i/>{site.status}</div>
        <h1><span>Hi, I’m </span>{site.name}<em>.</em>
          <svg className="rays" width="54" height="54" viewBox="0 0 54 54" fill="none" aria-hidden="true">
            <path d="M7 24 13 5M23 31l18-16M30 46l18-3" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round"/>
          </svg>
        </h1>
        <h2>{site.role}</h2>
        <p className="location"><MapPin size={19}/>{site.location.replace('Based in ', '')}</p>
      </> : <>
        <button className="back glass" onClick={() => visit(0)}><ArrowLeft size={16}/> Island Overview</button>
        <h1>{current.title}<em>.</em></h1>
        <p>{current.summary}</p>
      </>}
      <div className="actions">
        <button className="primary" onClick={() => chapter ? showDetails(chapter) : visit(1)}>{current.action}<ArrowRight size={19} /></button>
        {!chapter ? <button className="secondary glass" onClick={() => setPanel(5)}><FileText size={18}/> Résumé</button>
          : <button className="secondary glass" onClick={() => visit(chapter + 1)}>{chapter === 6 ? 'Home' : 'Next'}<ChevronRight size={17}/></button>}
      </div>
    </section>}
    {orbit && <div className="orbit-tip glass">
      <button onClick={() => controller.current?.zoomBy(.8)} aria-label="Zoom Out"><Minus size={17}/></button>
      <button onClick={() => controller.current?.resetView()} aria-label="Reset Camera"><RotateCcw size={17}/></button>
      <button onClick={() => controller.current?.zoomBy(1.25)} aria-label="Zoom In"><Plus size={17}/></button>
      <span>Drag to rotate · Tap a building to visit</span>
    </div>}
    <footer>
      <div className="socials">
        <a href={site.social.github} aria-label="GitHub" target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub} /></a>
        <a href={site.social.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faLinkedinIn} /></a>
        <a href={site.social.email} aria-label="Email"><Mail size={21}/></a>
        <LocalTime />
      </div>
      {!orbit && <div className="pager glass">
        <button aria-label="Previous Chapter" onClick={() => visit(chapter - 1)}><ChevronLeft size={20}/></button>
        {chapters.map(({ label }, i) => <button key={label} aria-label={`Go to ${label}`} aria-current={chapter === i ? 'step' : undefined} onClick={() => visit(i)}><i/></button>)}
        <button aria-label="Next Chapter" onClick={() => visit(chapter + 1)}><ChevronRight size={20}/></button>
      </div>}
      <div className="explore">
        {!orbit && <span><Mouse size={17}/> Scroll to explore</span>}
        {status === 'live' && <button className="glass" onClick={() => setOrbit(!orbit)} aria-label={orbit ? 'Exit Orbit' : 'Free Orbit'}>
          {orbit ? <X size={19}/> : <Orbit size={19}/>}<span>{orbit ? 'Exit Orbit' : 'Free Orbit'}</span>
        </button>}
      </div>
    </footer>
    {panel !== null && <Suspense fallback={<div role="status" className="orbit-tip glass">Loading…</div>}>
      <Details key={panel} index={panel} initialProject={project} close={() => setPanel(null)} open={i => { visit(i); if (i) showDetails(i) }}/>
    </Suspense>}
  </main>
}
