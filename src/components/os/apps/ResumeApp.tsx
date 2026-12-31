import {
  faCompress,
  faDownload,
  faExpand,
  faFileLines,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faPrint,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { experience } from '../../../data/experience'
import {
  resumeDocument,
  resumeEyebrow,
  resumeHeading,
  resumeSubtitle,
  resumeUnavailable,
  resumeZoomSteps,
  type ResumeZoomPercent,
} from '../../../data/resume'
import { education, site } from '../../../data/site'
import { skillCategories } from '../../../data/skills'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { probeResumeDocument } from '../../../os/resume/probeResumeDocument'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileResumeApp from '../mobile/apps/MobileResumeApp'
import Window from '../shell/Window'

type DocStatus = 'checking' | 'ready' | 'missing' | 'failed'
type PreviewStatus = 'idle' | 'loading' | 'shown' | 'failed'
type FitMode = 'custom' | 'width' | 'page'
type ViewMode = 'document' | 'summary'

const PAGE_ASPECT =
  resumeDocument.pageHeightPts / resumeDocument.pageWidthPts
const BASE_PAGE_WIDTH = 794
const PAGE_GAP = 16
const VIEWPORT_PAD = 24
const PREVIEW_LOAD_TIMEOUT_MS = 12_000

function nearestZoom(value: number): ResumeZoomPercent {
  let best: ResumeZoomPercent = resumeZoomSteps[0]
  let bestDelta = Math.abs(value - best)
  for (const step of resumeZoomSteps) {
    const delta = Math.abs(value - step)
    if (delta < bestDelta) {
      best = step
      bestDelta = delta
    }
  }
  return best
}

function clampZoom(value: number) {
  const min = resumeZoomSteps[0]
  const max = resumeZoomSteps[resumeZoomSteps.length - 1]
  return Math.min(max, Math.max(min, Math.round(value)))
}

function ResumeToolbar({
  status,
  viewMode,
  zoomPercent,
  fitMode,
  onViewModeChange,
  onZoomOut,
  onZoomIn,
  onFitWidth,
  onFitPage,
  onPrint,
}: {
  status: DocStatus
  viewMode: ViewMode
  zoomPercent: number
  fitMode: FitMode
  onViewModeChange: (mode: ViewMode) => void
  onZoomOut: () => void
  onZoomIn: () => void
  onFitWidth: () => void
  onFitPage: () => void
  onPrint: () => void
}) {
  const ready = status === 'ready'
  const minZoom = resumeZoomSteps[0]
  const maxZoom = resumeZoomSteps[resumeZoomSteps.length - 1]

  return (
    <div className="resume-toolbar" role="toolbar" aria-label="Resume tools">
      <div className="resume-toolbar-group resume-toolbar-group--zoom">
        <button
          type="button"
          className="resume-tool resume-tool--icon"
          onClick={onZoomOut}
          disabled={!ready || viewMode !== 'document' || zoomPercent <= minZoom}
          aria-label="Zoom out"
        >
          <FontAwesomeIcon
            icon={faMagnifyingGlassMinus}
            className="resume-tool-icon"
          />
        </button>

        <span className="resume-zoom-readout" aria-live="polite">
          {zoomPercent}%
        </span>

        <button
          type="button"
          className="resume-tool resume-tool--icon"
          onClick={onZoomIn}
          disabled={!ready || viewMode !== 'document' || zoomPercent >= maxZoom}
          aria-label="Zoom in"
        >
          <FontAwesomeIcon
            icon={faMagnifyingGlassPlus}
            className="resume-tool-icon"
          />
        </button>

        <button
          type="button"
          className={`resume-tool ${fitMode === 'width' ? 'resume-tool--active' : ''}`}
          onClick={onFitWidth}
          disabled={!ready || viewMode !== 'document'}
          aria-pressed={fitMode === 'width'}
          aria-label="Fit to width"
          title="Fit to width"
        >
          <FontAwesomeIcon icon={faExpand} className="resume-tool-icon" />
          <span className="resume-tool-label resume-tool-label--optional">
            Width
          </span>
        </button>

        <button
          type="button"
          className={`resume-tool ${fitMode === 'page' ? 'resume-tool--active' : ''}`}
          onClick={onFitPage}
          disabled={!ready || viewMode !== 'document'}
          aria-pressed={fitMode === 'page'}
          aria-label="Fit to page"
          title="Fit to page"
        >
          <FontAwesomeIcon icon={faCompress} className="resume-tool-icon" />
          <span className="resume-tool-label resume-tool-label--optional">
            Page
          </span>
        </button>
      </div>

      <div className="resume-mode-segmented" role="group" aria-label="Resume view">
        <button
          type="button"
          className={`resume-mode-btn ${viewMode === 'document' ? 'resume-mode-btn--active' : ''}`}
          onClick={() => onViewModeChange('document')}
          aria-pressed={viewMode === 'document'}
        >
          Document
        </button>
        <button
          type="button"
          className={`resume-mode-btn ${viewMode === 'summary' ? 'resume-mode-btn--active' : ''}`}
          onClick={() => onViewModeChange('summary')}
          aria-pressed={viewMode === 'summary'}
        >
          Interactive Summary
        </button>
      </div>

      <div className="resume-toolbar-group resume-toolbar-group--primary">
        <button
          type="button"
          className="resume-tool"
          onClick={onPrint}
          disabled={!ready}
          aria-label="Print resume"
        >
          <FontAwesomeIcon icon={faPrint} className="resume-tool-icon" />
          <span className="resume-tool-label resume-tool-label--optional">
            Print
          </span>
        </button>

        <a
          href={site.resumeUrl}
          download={site.resumeFileName}
          className={`resume-tool resume-tool--accent ${ready ? '' : 'resume-tool--disabled'}`}
          aria-disabled={!ready}
          tabIndex={ready ? 0 : -1}
          onClick={(event) => {
            if (!ready) event.preventDefault()
          }}
        >
          <FontAwesomeIcon icon={faDownload} className="resume-tool-icon" />
          <span className="resume-tool-label">Download PDF</span>
        </a>
      </div>
    </div>
  )
}

function ResumeInteractiveSummary({
  onOpenExperience,
}: {
  onOpenExperience: () => void
}) {
  return (
    <div className="resume-summary-sheet">
      <div className="resume-summary-head">
        <div>
          <h4 className="resume-summary-name">{site.name}</h4>
          <p className="resume-summary-role">
            {site.role} · {site.location}
          </p>
        </div>
        <span className="resume-summary-email">{site.email}</span>
      </div>

      <p className="resume-summary-tagline">{site.tagline}</p>

      <section className="resume-summary-section">
        <div className="resume-summary-section-head">
          <h5>Experience</h5>
          <button
            type="button"
            className="resume-summary-link"
            onClick={onOpenExperience}
          >
            Open in Experience
          </button>
        </div>
        <div className="resume-summary-roles">
          {experience.map((role) => (
            <div key={role.id} className="resume-summary-role-card">
              <div className="resume-summary-role-top">
                <strong>{role.position}</strong>
                <span>{role.period}</span>
              </div>
              <p className="resume-summary-company">{role.company}</p>
              <p className="resume-summary-desc">{role.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="resume-summary-cols">
        <section className="resume-summary-section">
          <h5>Education</h5>
          <ul className="resume-summary-list">
            {education.map((edu) => (
              <li key={edu.school}>
                <strong>{edu.degree}</strong>
                <span>
                  {edu.school} · {edu.period}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="resume-summary-section">
          <h5>Core Stack</h5>
          <div className="resume-summary-chips">
            {skillCategories
              .flatMap((cat) => cat.skills.slice(0, 3))
              .slice(0, 12)
              .map((skill) => (
                <span key={skill} className="projects-tag">
                  {skill}
                </span>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function ResumeEmptyState({
  onRetry,
  onOpenExperience,
  onOpenContact,
  showDownload,
}: {
  onRetry: () => void
  onOpenExperience: () => void
  onOpenContact: () => void
  showDownload: boolean
}) {
  return (
    <div className="resume-empty" role="status">
      <div className="resume-empty-icon" aria-hidden>
        <FontAwesomeIcon icon={faFileLines} />
      </div>
      <h4 className="resume-empty-title">{resumeUnavailable.title}</h4>
      <p className="resume-empty-copy">{resumeUnavailable.visitorCopy}</p>
      <div className="resume-empty-actions">
        <button
          type="button"
          className="resume-tool resume-tool--accent"
          onClick={onRetry}
        >
          <FontAwesomeIcon icon={faRotateRight} className="resume-tool-icon" />
          <span className="resume-tool-label">{resumeUnavailable.retryLabel}</span>
        </button>
        {showDownload ? (
          <a
            href={site.resumeUrl}
            download={site.resumeFileName}
            className="resume-tool"
          >
            <FontAwesomeIcon icon={faDownload} className="resume-tool-icon" />
            <span className="resume-tool-label">Download</span>
          </a>
        ) : null}
        <button type="button" className="resume-tool" onClick={onOpenExperience}>
          {resumeUnavailable.openExperienceLabel}
        </button>
        <button
          type="button"
          className="resume-tool"
          onClick={onOpenContact}
        >
          {resumeUnavailable.contactLabel}
        </button>
      </div>
      {import.meta.env.DEV ? (
        <p className="resume-empty-hint">{resumeUnavailable.ownerHint}</p>
      ) : null}
    </div>
  )
}

export default function ResumeApp() {
  const { mode: presentation } = useOsPresentation()
  const { openApp } = useWindowManager()
  const [status, setStatus] = useState<DocStatus>('checking')
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>('idle')
  const [probeKey, setProbeKey] = useState(0)
  const [zoomPercent, setZoomPercent] = useState(100)
  const [fitMode, setFitMode] = useState<FitMode>('width')
  const [viewMode, setViewMode] = useState<ViewMode>('document')
  const [activePage, setActivePage] = useState(1)
  const viewportRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const viewportSizeRef = useRef({ width: 0, height: 0 })

  const pageHeight = BASE_PAGE_WIDTH * PAGE_ASPECT
  const documentHeight =
    pageHeight * resumeDocument.pageCount +
    PAGE_GAP * (resumeDocument.pageCount - 1)

  const runProbe = useCallback(() => {
    setStatus('checking')
    setPreviewStatus('idle')
    setProbeKey((key) => key + 1)
  }, [])

  useEffect(() => {
    if (presentation === 'mobile') return
    const controller = new AbortController()
    void probeResumeDocument(resumeDocument.url, controller.signal).then(
      (ok) => {
        if (controller.signal.aborted) return
        if (ok) {
          setStatus('ready')
          setPreviewStatus('loading')
          return
        }
        setStatus('missing')
        setPreviewStatus('idle')
      },
    )
    return () => controller.abort()
  }, [presentation, probeKey])

  useEffect(() => {
    if (status !== 'ready' || previewStatus !== 'loading') return
    const timer = window.setTimeout(() => {
      setPreviewStatus((current) =>
        current === 'loading' ? 'shown' : current,
      )
    }, PREVIEW_LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [status, previewStatus, probeKey])

  const applyFit = useCallback((mode: FitMode) => {
    const { width, height } = viewportSizeRef.current
    if (width <= 0 || height <= 0) return

    const measuredWidth = Math.max(120, width - VIEWPORT_PAD * 2)
    const viewportCap =
      typeof window !== 'undefined'
        ? Math.max(120, window.innerWidth - VIEWPORT_PAD * 2)
        : measuredWidth
    const availableWidth = Math.min(measuredWidth, viewportCap)
    const availableHeight = Math.max(120, height - VIEWPORT_PAD * 2)

    if (mode === 'width') {
      const next = clampZoom((availableWidth / BASE_PAGE_WIDTH) * 100)
      setZoomPercent(next)
      setFitMode('width')
      return
    }

    if (mode === 'page') {
      const widthZoom = (availableWidth / BASE_PAGE_WIDTH) * 100
      const heightZoom = (availableHeight / pageHeight) * 100
      setZoomPercent(clampZoom(Math.min(widthZoom, heightZoom)))
      setFitMode('page')
    }
  }, [pageHeight])

  useEffect(() => {
    if (status !== 'ready' || viewMode !== 'document') return
    const node = viewportRef.current
    if (!node) return

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      viewportSizeRef.current = { width, height }
      if (fitMode === 'width' || fitMode === 'page') {
        applyFit(fitMode)
      }
    })

    observer.observe(node)
    const rect = node.getBoundingClientRect()
    viewportSizeRef.current = { width: rect.width, height: rect.height }
    if (fitMode === 'width' || fitMode === 'page') {
      applyFit(fitMode)
    }

    return () => observer.disconnect()
  }, [applyFit, fitMode, status, viewMode])

  const zoomOut = () => {
    const current = nearestZoom(zoomPercent)
    const index = resumeZoomSteps.indexOf(current)
    const next = resumeZoomSteps[Math.max(0, index - 1)] ?? current
    setZoomPercent(next)
    setFitMode('custom')
  }

  const zoomIn = () => {
    const current = nearestZoom(zoomPercent)
    const index = resumeZoomSteps.indexOf(current)
    const next =
      resumeZoomSteps[Math.min(resumeZoomSteps.length - 1, index + 1)] ??
      current
    setZoomPercent(next)
    setFitMode('custom')
  }

  const jumpToPage = (pageNum: number) => {
    setActivePage(pageNum)
    setViewMode('document')
    const node = viewportRef.current
    if (!node) return
    const targetTop = (pageNum - 1) * (pageHeight + PAGE_GAP) * (zoomPercent / 100)
    node.scrollTo({ top: targetTop, behavior: 'smooth' })
  }

  const printResume = () => {
    if (status !== 'ready') return
    const frame = iframeRef.current
    try {
      frame?.contentWindow?.focus()
      frame?.contentWindow?.print()
      return
    } catch {
      // Fall through to popup print workflow.
    }

    const popup = window.open(resumeDocument.url, '_blank', 'noopener,noreferrer')
    if (!popup) return
    const handleLoad = () => {
      try {
        popup.focus()
        popup.print()
      } catch {
        // Browser may block scripted print; user can print from the tab.
      }
    }
    popup.addEventListener('load', handleLoad)
  }

  const scale = zoomPercent / 100
  const stageStyle = {
    width: BASE_PAGE_WIDTH * scale,
    height: documentHeight * scale,
  } satisfies CSSProperties

  const paperStyle = {
    width: BASE_PAGE_WIDTH,
    height: documentHeight,
    transform: `scale(${scale})`,
  } satisfies CSSProperties

  const viewerSrc = `${resumeDocument.url}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`
  const showPreview = status === 'ready' && viewMode === 'document'
  const showEmpty =
    (status === 'missing' || status === 'failed') && viewMode === 'document'

  if (presentation === 'mobile') {
    return (
      <Window
        id="resume"
        bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      >
        <MobileResumeApp />
      </Window>
    )
  }

  return (
    <Window
      id="resume"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
      toolbar={
        <ResumeToolbar
          status={status}
          viewMode={viewMode}
          zoomPercent={zoomPercent}
          fitMode={fitMode}
          onViewModeChange={setViewMode}
          onZoomOut={zoomOut}
          onZoomIn={zoomIn}
          onFitWidth={() => applyFit('width')}
          onFitPage={() => applyFit('page')}
          onPrint={printResume}
        />
      }
    >
      <div className="resume-shell">
        <header className="resume-header">
          <div className="resume-header-copy">
            <p className="resume-eyebrow">{resumeEyebrow}</p>
            <h3 className="resume-title">{resumeHeading}</h3>
            <p className="resume-subtitle">{resumeSubtitle}</p>
          </div>

          <div className="resume-doc-meta" aria-label="Document information">
            <span className="resume-doc-filename">{resumeDocument.fileName}</span>
            {status === 'ready' ? (
              <>
                <span className="resume-doc-meta-sep" aria-hidden>
                  ·
                </span>
                <span className="resume-doc-meta-item">
                  {resumeDocument.pageCount} pages
                </span>
                <span className="resume-doc-meta-sep" aria-hidden>
                  ·
                </span>
                <span className="resume-doc-meta-item">
                  {resumeDocument.pageLabel}
                </span>
              </>
            ) : null}
          </div>
        </header>

        <div className="resume-preview-workspace">
          {status === 'ready' && viewMode === 'document' ? (
            <aside className="resume-thumbs-rail" aria-label="Document pages">
              {Array.from({ length: resumeDocument.pageCount }, (_, idx) => {
                const pageNum = idx + 1
                const active = activePage === pageNum
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => jumpToPage(pageNum)}
                    className={`resume-thumb-btn ${active ? 'resume-thumb-btn--active' : ''}`}
                    aria-label={`Page ${pageNum}`}
                  >
                    <span className="resume-thumb-sheet" aria-hidden>
                      <span className="resume-thumb-bar resume-thumb-bar--head" />
                      <span className="resume-thumb-bar" />
                      <span className="resume-thumb-bar" />
                      <span className="resume-thumb-bar resume-thumb-bar--short" />
                    </span>
                    <span className="resume-thumb-num">{pageNum}</span>
                  </button>
                )
              })}
            </aside>
          ) : null}

          <div ref={viewportRef} className="resume-main scrollbar-thin">
            {viewMode === 'summary' ? (
              <ResumeInteractiveSummary
                onOpenExperience={() => openApp('experience')}
              />
            ) : (
              <>
                {status === 'checking' ? (
                  <div className="os-app-loading resume-state" role="status">
                    Loading resume document…
                  </div>
                ) : null}

                {showEmpty ? (
                  <ResumeEmptyState
                    onRetry={runProbe}
                    onOpenExperience={() => openApp('experience')}
                    onOpenContact={() => openApp('contact')}
                    showDownload={status === 'failed'}
                  />
                ) : null}

                {showPreview ? (
                  <div className="resume-stage" style={stageStyle}>
                    <div className="resume-paper" style={paperStyle}>
                      {previewStatus === 'loading' ? (
                        <div className="resume-preview-pending" role="status">
                          Preparing preview…
                        </div>
                      ) : null}
                      <iframe
                        key={probeKey}
                        ref={iframeRef}
                        className="resume-frame"
                        title={`${site.name} resume`}
                        src={viewerSrc}
                        loading="lazy"
                        onLoad={() => {
                          setPreviewStatus('shown')
                        }}
                        onError={() => {
                          setPreviewStatus('failed')
                          setStatus('failed')
                        }}
                      />
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </Window>
  )
}
