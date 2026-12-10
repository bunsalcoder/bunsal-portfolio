import {
  faDownload,
  faFileLines,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faExpand,
  faCompress,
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
import {
  resumeDocument,
  resumeEyebrow,
  resumeHeading,
  resumeSubtitle,
  resumeUnavailable,
  resumeZoomSteps,
  type ResumeZoomPercent,
} from '../../../data/resume'
import { site } from '../../../data/site'
import { useOsPresentation } from '../../../os/OsPresentationContext'
import { probeResumeDocument } from '../../../os/resume/probeResumeDocument'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MobileResumeApp from '../mobile/apps/MobileResumeApp'
import Window from '../shell/Window'

type DocStatus = 'checking' | 'ready' | 'missing' | 'failed'
type PreviewStatus = 'idle' | 'loading' | 'shown' | 'failed'
type FitMode = 'custom' | 'width' | 'page'

const PAGE_ASPECT =
  resumeDocument.pageHeightPts / resumeDocument.pageWidthPts
/** Base CSS width for one A4 page at 100% zoom (~96dpi). */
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
  zoomPercent,
  fitMode,
  onZoomOut,
  onZoomIn,
  onFitWidth,
  onFitPage,
  onPrint,
}: {
  status: DocStatus
  zoomPercent: number
  fitMode: FitMode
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
      <div className="resume-toolbar-group resume-toolbar-group--primary">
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
          <span className="resume-tool-label">Download</span>
        </a>

        <button
          type="button"
          className="resume-tool"
          onClick={onPrint}
          disabled={!ready}
          aria-label="Print resume"
        >
          <FontAwesomeIcon icon={faPrint} className="resume-tool-icon" />
          <span className="resume-tool-label">Print</span>
        </button>
      </div>

      <div className="resume-toolbar-sep" aria-hidden />

      <div className="resume-toolbar-group resume-toolbar-group--zoom">
        <button
          type="button"
          className="resume-tool resume-tool--icon"
          onClick={onZoomOut}
          disabled={!ready || zoomPercent <= minZoom}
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
          disabled={!ready || zoomPercent >= maxZoom}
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
          disabled={!ready}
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
          disabled={!ready}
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
    // Some browsers never fire iframe error for PDF plugins; clear the pending
    // veil so a reachable document is not stuck behind a loading mask.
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

    // Cap against the real viewport so a wide PDF page cannot inflate fit-width
    // measurements when a parent flex item temporarily grows with content.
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
    if (status !== 'ready') return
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
    // Initial fit once the preview mounts.
    const rect = node.getBoundingClientRect()
    viewportSizeRef.current = { width: rect.width, height: rect.height }
    if (fitMode === 'width' || fitMode === 'page') {
      applyFit(fitMode)
    }

    return () => observer.disconnect()
  }, [applyFit, fitMode, status])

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

  const fitWidth = () => applyFit('width')
  const fitPage = () => applyFit('page')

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
  const showPreview = status === 'ready'
  const showEmpty = status === 'missing' || status === 'failed'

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
          zoomPercent={zoomPercent}
          fitMode={fitMode}
          onZoomOut={zoomOut}
          onZoomIn={zoomIn}
          onFitWidth={fitWidth}
          onFitPage={fitPage}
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

          {status === 'ready' ? (
            <div className="resume-doc-meta" aria-label="Document information">
              <span className="resume-doc-meta-item">{resumeDocument.format}</span>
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
            </div>
          ) : null}
        </header>

        <div ref={viewportRef} className="resume-main scrollbar-thin">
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
        </div>
      </div>
    </Window>
  )
}
