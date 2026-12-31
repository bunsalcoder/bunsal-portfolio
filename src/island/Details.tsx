import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowUpRight, BookOpen, BriefcaseBusiness, Check, ChevronRight, CodeXml, Copy, Download,
  FileText, GraduationCap, Languages, Layers, Mail, MapPin, Menu, Monitor, Search, Send, X,
} from 'lucide-react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faGithub, faLinkedinIn } from '@fortawesome/free-brands-svg-icons'
import portrait from '../assets/profile-light.jpg'
import { aboutIntro, aboutApproach, aboutBio, aboutLanguages } from '../data/about'
import { contactFormLimits, contactPlaceholders } from '../data/contact'
import { experience } from '../data/experience'
import { professionalWork, projects } from '../data/projects'
import { education, site } from '../data/site'
import { techCategories, technologies } from '../data/skills'
import { trimContactValues, validateContactForm } from '../os/contact/validateContactForm'
import { probeResumeDocument } from '../os/resume/probeResumeDocument'
import { getContactConfigurationStatus, submitContactMessage } from '../services/contactSubmission'
import { chapters } from './chapters'
import './details.css'

function Directory({ open }: { open: (i: number) => void }) {
  const [query, setQuery] = useState('')
  const keywords = ['', 'profile education', technologies.map(t => t.name).join(' '),
    [...projects, ...professionalWork].map(p => p.name).join(' '), experience.map(e => e.company).join(' '),
    'resume cv pdf', 'email linkedin github']
  const matches = chapters.map((c, i) => ({ ...c, i })).filter(c =>
    `${c.label} ${c.title} ${keywords[c.i]}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <label className="search"><Search size={18}/>
      <input type="search" placeholder="Search sections, projects, skills…" aria-label="Search portfolio"
        value={query} onChange={e => setQuery(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && matches.length && !e.nativeEvent.isComposing) {
            // Don't let the same key activate the new dialog's focused close button.
            e.preventDefault()
            open(matches[0].i)
          }
        }}/>
    </label>
    <div className="directory">
      {matches.map(({ i, icon: Icon, label }) => <button key={i} onClick={() => open(i)}><Icon/>{label}<ChevronRight/></button>)}
      {!query && <a href="?view=os"><Monitor/>Bunsal OS<ArrowUpRight/></a>}
      {!matches.length && <p>No results. Try “Rean” or “React”.</p>}
    </div>
  </>
}

function Education() {
  return <div className="education">
    <h4><GraduationCap/>Education</h4>
    {education.map(e => <div key={e.school}>
      <strong>{e.degree}</strong><span>{e.school}</span><small>{e.period}</small>
    </div>)}
  </div>
}

function Profile() {
  return <div className="profile">
    <img src={portrait} alt={site.name}/>
    <div><h3>{site.name}</h3><strong>{site.role}</strong></div>
    <span><MapPin/>{site.locationShort}, Cambodia</span>
    <span><Languages/>{aboutLanguages}</span>
  </div>
}

function About({ open }: { open: (i: number) => void }) {
  return <div className="split">
    <aside><Profile/>
      <button className="primary" onClick={() => open(6)}>Get In Touch <ArrowUpRight/></button>
    </aside>
    <article className="reading">
      <h3>Hi, I’m {site.name}<em>.</em></h3>
      <p>{aboutIntro}</p>
      <details><summary>My background</summary>{aboutBio.map(line => <p key={line}>{line}</p>)}</details>
      <h4><CodeXml/>How I work</h4><p>{aboutApproach}</p>
      <Education/>
    </article>
  </div>
}

function Skills() {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const items = technologies.filter(t => (filter === 'all' || t.category === filter) &&
    [t.name, ...(t.aliases ?? [])].some(name => name.toLowerCase().includes(query.toLowerCase().trim())))
  return <div className="split">
    <aside className="choices">
      <h4><Layers/>Categories</h4>
      {[{ id: 'all', shortTitle: 'All' }, ...techCategories].map(c =>
        <button key={c.id} aria-label={c.shortTitle} aria-pressed={filter === c.id}
          onClick={() => { setFilter(c.id); setQuery('') }}>{c.shortTitle}
          <small>{c.id === 'all' ? technologies.length : technologies.filter(t => t.category === c.id).length}</small></button>)}
    </aside>
    <div className="reading catalog">
      <label className="search"><Search/><input type="search" aria-label="Search skills" placeholder="Search technologies"
        value={query} onChange={e => setQuery(e.target.value)}/></label>
      <div className="skills" key={filter}>
        {items.map(t => <section key={t.id}><div className="tech-icon" style={{ backgroundColor: t.tone + '1c' }}>
          <FontAwesomeIcon icon={t.icon} style={{ color: `color-mix(in srgb, ${t.tone} 68%, var(--ink))` }}/>
        </div><div><strong>{t.name}</strong><p>{t.description}</p></div></section>)}
        {!items.length && <p role="status">No matching technologies.</p>}
      </div>
    </div>
  </div>
}

function Tags({ values }: { values: string[] }) {
  return <div className="tags">{values.map(item => <span key={item}>{item}</span>)}</div>
}

function Projects({ initialProject }: { initialProject: number }) {
  const [selected, setSelected] = useState(initialProject)
  const project = projects[selected]
  const work = professionalWork[selected - projects.length]
  return <div className="split">
    <aside className="choices">
      <h4><BookOpen/>Learning apps</h4>
      {projects.map((p, i) => <button key={p.id} aria-pressed={selected === i} onClick={() => setSelected(i)}>
        <img src={p.details.screenshots[0].src} alt=""/>{p.name}</button>)}
      <h4><BriefcaseBusiness/>Professional work</h4>
      {professionalWork.map((p, i) => <button key={p.id} aria-pressed={selected === projects.length + i}
        onClick={() => setSelected(projects.length + i)}>{p.name}</button>)}
    </aside>
    {project ? <article className="reading" key={project.id}>
      <a className="preview" href={project.links?.live} target="_blank" rel="noreferrer">
        <img {...project.details.screenshots[0]}/>
      </a>
      <h3>{project.name}</h3><p>{project.details.overview}</p>
      <div className="actions">
        <a className="primary" href={project.links?.live} target="_blank" rel="noreferrer">Live Demo <ArrowUpRight/></a>
        <a className="secondary" href={project.links?.github} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub}/> GitHub</a>
      </div>
      <h4>Built with</h4><Tags values={project.technologies}/>
      <details><summary>Challenge &amp; solution</summary><p>{project.details.problem}</p><p>{project.details.solution}</p></details>
    </article> : <article className="reading" key={work.id}>
      <h3>{work.name}</h3><strong>{work.context}</strong><p>{work.summary}</p>
      <h4>My contribution</h4><p>{work.contribution}</p>
      {!!work.products.length && <p>{work.products.join(' · ')}</p>}
      <h4>Built with</h4><Tags values={work.technologies}/>
    </article>}
  </div>
}

function Career() {
  const [selected, setSelected] = useState(0)
  const job = experience[selected]
  return <div className="split">
    <aside className="choices employers">
      <h4><BriefcaseBusiness/>Career history</h4>
      {experience.map((e, i) => <button key={e.id} onClick={() => setSelected(i)} aria-pressed={selected === i}>
        {e.logo && <img src={e.logo.src} alt=""/>}
        <span>{e.companyShort}<small>{e.period}</small></span>
      </button>)}
    </aside>
    <article className="reading" key={job.id}>
      <div className="role">
        {job.logo && <img {...job.logo}/>}
        <div><h3>{job.company}</h3><strong>{job.position}</strong></div>
      </div>
      <div className="period">{!job.endMonth && <i/>}{job.period}</div>
      <p>{job.description}</p>
      <h4>Contributions</h4>
      <ul>{job.achievements.map(item => <li key={item}>{item}</li>)}</ul>
      <h4>Technologies</h4><Tags values={job.technologies}/>
    </article>
  </div>
}

function Resume() {
  const [available, setAvailable] = useState<boolean | null>(null)
  useEffect(() => {
    const abort = new AbortController()
    probeResumeDocument(site.resumeUrl, abort.signal).then(ok => {
      if (!abort.signal.aborted) setAvailable(ok)
    })
    return () => abort.abort()
  }, [])
  return <div className="split">
    <aside><Profile/>
      {available ? <div className="resume-links">
        <a className="primary" href={site.resumeUrl} target="_blank" rel="noreferrer">Open PDF <ArrowUpRight/></a>
        <a className="secondary" href={site.resumeUrl} download={site.resumeFileName}>Download <Download/></a>
      </div> : <p role="status">{available === null ? 'Checking PDF…' : <>PDF unavailable. <a href={site.social.email}>Request a copy by email</a>.</>}</p>}
    </aside>
    <article className="reading">
      <h4><FileText/>Professional summary</h4><p>{site.summary}</p>
      <h4><BriefcaseBusiness/>Experience</h4>
      {experience.map(job => <div className="resume-job" key={job.id}>
        {job.logo && <img {...job.logo}/>}<div><strong>{job.position}</strong><span>{job.company}</span></div><small>{job.period}</small>
      </div>)}
      <Education/>
    </article>
  </div>
}

function Contact() {
  const config = getContactConfigurationStatus()
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [copied, setCopied] = useState(false)
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const values = trimContactValues({
      name: String(data.get('name')), email: String(data.get('email')),
      subject: String(data.get('subject')), message: String(data.get('message')),
    })
    const error = Object.values(validateContactForm(values))[0]
    if (error) return setFeedback(error)
    setPending(true)
    setFeedback('')
    const result = await submitContactMessage(values)
    if (result.ok) form.reset()
    setFeedback(result.ok ? 'Thanks! Your message was sent.' : result.message)
    setPending(false)
  }
  return <div className="split contact">
    <aside>
      <Profile/>
      <div className="contact-links">
        <div><a href={site.social.email}><Mail/>{site.email}</a>
          <button aria-label="Copy email" onClick={async () => {
            try { await navigator.clipboard.writeText(site.email); setCopied(true) }
            catch { setFeedback('Select the address to copy it manually.') }
          }}>{copied ? <Check/> : <Copy/>}</button>
        </div>
        <a href={site.social.github} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub}/>GitHub <ArrowUpRight/></a>
        <a href={site.social.linkedin} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faLinkedinIn}/>LinkedIn <ArrowUpRight/></a>
      </div>
    </aside>
    <div className="reading"><h3>Send a message</h3><p>{site.status} in full-stack development.</p>
    {config.configured ? <form onSubmit={send}>
      {(['name', 'email', 'subject', 'message'] as const).map(field => {
        const props = { name: field, required: true, placeholder: contactPlaceholders[field], maxLength: contactFormLimits[field].max }
        return <label key={field}>{field}{field === 'message' ? <textarea {...props} rows={5}/> :
          <input {...props} type={field === 'email' ? 'email' : 'text'}/>}</label>
      })}
      <button className="primary" disabled={pending}>{pending ? 'Sending…' : 'Send Message'}<Send size={17}/></button>
    </form> : <p>{config.message}</p>}
    <p role="status">{feedback}</p></div>
  </div>
}

export default function Details({ index, initialProject, close, open }: {
  index: number
  initialProject: number
  close: () => void
  open: (i: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLInputElement>('.directory-panel input[type=search]')?.focus()
    return () => el.close()
  }, [])
  const Content = [Directory, About, Skills, Projects, Career, Resume, Contact][index]
  const Icon = index ? chapters[index].icon : Menu
  return <dialog ref={dialog} className={!index ? 'directory-panel' : undefined} aria-labelledby="detail-title" onCancel={close}
    onClick={e => { if (e.target === dialog.current) close() }}>
    <div className="sheet">
      <header><h2 id="detail-title"><Icon/>{index ? chapters[index].title : 'Explore'}</h2>
        <button className="round" onClick={close} aria-label="Close"><X/></button>
      </header>
      <div className="sheet-body"><Content open={open} initialProject={initialProject}/></div>
    </div>
  </dialog>
}
