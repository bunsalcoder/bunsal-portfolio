import {
  faDownload,
  faExternalLink,
  faFileLines,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import { experience } from '../../../../data/experience'
import {
  resumeDocument,
  resumeSubtitle,
  resumeUnavailable,
} from '../../../../data/resume'
import { education, site } from '../../../../data/site'
import { skillCategories } from '../../../../data/skills'
import { probeResumeDocument } from '../../../../os/resume/probeResumeDocument'
import { useWindowManager } from '../../../../os/WindowManagerContext'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
} from './MobileAppChrome'

type DocStatus = 'checking' | 'ready' | 'missing' | 'failed'
type MobileResumeTab = 'summary' | 'pdf'

/** iOS 26 Quick Look Resume — Summary | PDF Preview segmented control & floating Liquid Glass bottom action bar. */
export default function MobileResumeApp() {
  const { openApp } = useWindowManager()
  const [status, setStatus] = useState<DocStatus>('checking')
  const [probeKey, setProbeKey] = useState(0)
  const [tab, setTab] = useState<MobileResumeTab>('pdf')

  const runProbe = useCallback(() => {
    setStatus('checking')
    setProbeKey((key) => key + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void probeResumeDocument(resumeDocument.url, controller.signal).then(
      (ok) => {
        if (!controller.signal.aborted) {
          setStatus(ok ? 'ready' : 'missing')
        }
      },
    )
    return () => controller.abort()
  }, [probeKey])

  const ready = status === 'ready'
  const unavailable = status === 'missing' || status === 'failed'

  return (
    <div className="os-mapp-resume-shell">
      <MobileAppScroll aria-label="Resume" className="os-mapp-resume-scroll">
        <header className="os-mapp-intro">
          <h2 className="os-mapp-intro-title">{site.name} — Resume</h2>
          <p className="os-mapp-intro-desc">{resumeSubtitle}</p>
          {ready ? (
            <p className="os-mapp-count">
              {resumeDocument.format} · {resumeDocument.pageCount} pages ·{' '}
              {resumeDocument.pageLabel}
            </p>
          ) : null}
        </header>

        <div className="os-mapp-segmented" role="tablist" aria-label="Resume view">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'summary'}
            className={`os-mapp-segmented-btn${tab === 'summary' ? ' os-mapp-segmented-btn--active' : ''}`}
            onClick={() => setTab('summary')}
          >
            Summary
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pdf'}
            className={`os-mapp-segmented-btn${tab === 'pdf' ? ' os-mapp-segmented-btn--active' : ''}`}
            onClick={() => setTab('pdf')}
          >
            PDF Preview
          </button>
        </div>

        {tab === 'summary' ? (
          <div className="os-mapp-resume-summary-card">
            <div className="os-mapp-resume-sheet-header">
              <strong>{site.name}</strong>
              <span>{site.role} · {site.locationShort}</span>
            </div>
            <p className="os-mapp-body">{site.tagline}</p>

            <div className="os-mapp-resume-summary-block">
              <p className="os-mapp-inset-heading">EXPERIENCE</p>
              <ul className="os-mapp-plain-list">
                {experience.map((role) => (
                  <li key={role.id} className="os-mapp-edu">
                    <p className="os-mapp-edu-degree">{role.position}</p>
                    <p className="os-mapp-edu-school">{role.company}</p>
                    <p className="os-mapp-edu-period">{role.period}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="os-mapp-resume-summary-block">
              <p className="os-mapp-inset-heading">EDUCATION</p>
              <ul className="os-mapp-plain-list">
                {education.map((edu) => (
                  <li key={edu.school} className="os-mapp-edu">
                    <p className="os-mapp-edu-degree">{edu.degree}</p>
                    <p className="os-mapp-edu-school">{edu.school}</p>
                    <p className="os-mapp-edu-period">{edu.period}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="os-mapp-chip-row">
              {skillCategories
                .flatMap((c) => c.skills.slice(0, 2))
                .slice(0, 10)
                .map((s) => (
                  <span key={s} className="os-mapp-chip os-mapp-chip--quiet">
                    {s}
                  </span>
                ))}
            </div>
          </div>
        ) : (
          <>
            {status === 'checking' ? (
              <div className="os-mapp-empty os-mapp-resume-empty" role="status">
                <p className="os-mapp-empty-desc">Loading resume document…</p>
              </div>
            ) : null}

            {unavailable ? (
              <div className="os-mapp-empty os-mapp-resume-empty" role="status">
                <div className="os-mapp-resume-icon os-mapp-resume-icon--muted" aria-hidden>
                  <FontAwesomeIcon icon={faFileLines} />
                </div>
                <p className="os-mapp-empty-title">{resumeUnavailable.title}</p>
                <p className="os-mapp-empty-desc">{resumeUnavailable.visitorCopy}</p>
                <div className="os-mapp-cta-row">
                  <button
                    type="button"
                    className="os-mapp-cta os-mapp-cta--accent"
                    onClick={runProbe}
                  >
                    <FontAwesomeIcon icon={faRotateRight} aria-hidden />
                    {resumeUnavailable.retryLabel}
                  </button>
                  {status === 'failed' ? (
                    <a
                      href={site.resumeUrl}
                      download={site.resumeFileName}
                      className="os-mapp-cta"
                    >
                      <FontAwesomeIcon icon={faDownload} aria-hidden />
                      Download PDF
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className="os-mapp-cta"
                    onClick={() => openApp('experience')}
                  >
                    Experience
                  </button>
                  <button
                    type="button"
                    className="os-mapp-cta"
                    onClick={() => openApp('contact')}
                  >
                    Contact
                  </button>
                </div>
                {import.meta.env.DEV ? (
                  <p className="os-mapp-empty-desc">{resumeUnavailable.ownerHint}</p>
                ) : null}
              </div>
            ) : null}

            {ready ? (
              <div className="os-mapp-resume-preview" aria-label="Document preview">
                <div className="os-mapp-resume-preview-fallback">
                  <FontAwesomeIcon icon={faFileLines} aria-hidden />
                  <p className="os-mapp-empty-title">{resumeDocument.fileName}</p>
                  <p className="os-mapp-empty-desc">
                    Quick Look preview — use Download PDF or Open Full Document below for your device PDF reader.
                  </p>
                </div>
                <iframe
                  className="os-mapp-resume-frame"
                  title={`${site.name} resume`}
                  src={`${resumeDocument.url}#toolbar=0&navpanes=0&view=FitH`}
                  loading="lazy"
                />
              </div>
            ) : null}
          </>
        )}

        <MobileAppJumpRow>
          <MobileAppJump appId="experience" label="Experience" />
          <MobileAppJump appId="contact" label="Contact" />
        </MobileAppJumpRow>
      </MobileAppScroll>

      {ready ? (
        <div className="os-mapp-resume-floating-bar">
          <a
            href={site.resumeUrl}
            download={site.resumeFileName}
            className="os-mapp-cta os-mapp-cta--accent"
          >
            <FontAwesomeIcon icon={faDownload} aria-hidden />
            Download PDF
          </a>
          <a
            href={site.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="os-mapp-cta"
          >
            <FontAwesomeIcon icon={faExternalLink} aria-hidden />
            Open Full Document
          </a>
        </div>
      ) : null}
    </div>
  )
}
