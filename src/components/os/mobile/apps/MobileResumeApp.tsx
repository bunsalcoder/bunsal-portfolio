import {
  faDownload,
  faExternalLink,
  faFileLines,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState } from 'react'
import {
  resumeAssetPath,
  resumeDocument,
  resumeSubtitle,
} from '../../../../data/resume'
import { site } from '../../../../data/site'
import { probeResumeDocument } from '../../../../os/resume/probeResumeDocument'
import {
  MobileAppJump,
  MobileAppJumpRow,
  MobileAppScroll,
} from './MobileAppChrome'

type DocStatus = 'checking' | 'ready' | 'missing'

/** Mobile resume access — download / open actions with honest unavailable state. */
export default function MobileResumeApp() {
  const [status, setStatus] = useState<DocStatus>('checking')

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
  }, [])

  const ready = status === 'ready'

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
        <div className="os-mapp-empty" role="status">
          <p className="os-mapp-empty-desc">Loading resume document…</p>
        </div>
      ) : null}

      {status === 'missing' ? (
        <div className="os-mapp-empty" role="status">
          <div className="os-mapp-resume-icon os-mapp-resume-icon--muted" aria-hidden>
            <FontAwesomeIcon icon={faFileLines} />
          </div>
          <p className="os-mapp-empty-title">Resume document not added yet</p>
          <p className="os-mapp-empty-desc">
            Place the real CV PDF at{' '}
            <code className="os-mapp-code">{resumeAssetPath}</code> so download
            and view actions can use it.
          </p>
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
