import {
  faDownload,
  faExternalLink,
  faFileLines,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import {
  resumeDocument,
  resumeSubtitle,
  resumeUnavailable,
} from '../../../../data/resume'
import { site } from '../../../../data/site'
import { probeResumeDocument } from '../../../../os/resume/probeResumeDocument'
import { useWindowManager } from '../../../../os/WindowManagerContext'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
} from './MobileAppChrome'

type DocStatus = 'checking' | 'ready' | 'missing' | 'failed'

/** Mobile resume access — download / open actions with honest unavailable state. */
export default function MobileResumeApp() {
  const { openApp } = useWindowManager()
  const [status, setStatus] = useState<DocStatus>('checking')
  const [probeKey, setProbeKey] = useState(0)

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
    <MobileAppScroll aria-label="Resume">
      <header className="os-mapp-intro">
        <div className="os-mapp-resume-icon" aria-hidden>
          <FontAwesomeIcon icon={faFileLines} />
        </div>
        <h2 className="os-mapp-intro-title">{site.name} — Resume</h2>
        <p className="os-mapp-intro-desc">{resumeSubtitle}</p>
        {ready ? (
          <p className="os-mapp-count">
            {resumeDocument.format} · {resumeDocument.pageCount} pages ·{' '}
            {resumeDocument.pageLabel}
          </p>
        ) : null}
      </header>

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
        <>
          <div className="os-mapp-resume-actions">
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
              Open / view
            </a>
          </div>

          <div className="os-mapp-resume-preview" aria-label="Document preview">
            <div className="os-mapp-resume-preview-fallback">
              <FontAwesomeIcon icon={faFileLines} aria-hidden />
              <p className="os-mapp-empty-title">{resumeDocument.fileName}</p>
              <p className="os-mapp-empty-desc">
                In-app PDF preview is limited on many phones. Use Open / view or
                Download to read the document in your device viewer.
              </p>
            </div>
            <iframe
              className="os-mapp-resume-frame"
              title={`${site.name} resume`}
              src={`${resumeDocument.url}#toolbar=0&navpanes=0&view=FitH`}
              loading="lazy"
            />
          </div>
        </>
      ) : null}

      <MobileAppJumpRow>
        <MobileAppJump appId="experience" label="Experience" />
        <MobileAppJump appId="contact" label="Contact" />
      </MobileAppJumpRow>
    </MobileAppScroll>
  )
}
