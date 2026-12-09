import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { useSystemMonitor } from '../../../hooks/useSystemMonitor'
import {
  formatBytes,
  formatDownlink,
  formatEffectiveType,
  formatHeapPercent,
  formatHeapSummary,
  formatOnline,
  formatRtt,
  formatUptime,
  formatVisibility,
  type MemoryReading,
  type SystemMonitorSnapshot,
} from '../../../os/systemMonitor'

function MetricCell({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="system-monitor-metric">
      <p className="type-badge text-text-soft">{label}</p>
      <p className="type-nav font-semibold tabular-nums text-text-primary">
        {value}
      </p>
      {hint ? (
        <p className="type-badge mt-0.5 text-text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

function StatusPill({
  online,
}: {
  online: boolean
}) {
  return (
    <span
      className={`system-monitor-status ${
        online
          ? 'system-monitor-status--online'
          : 'system-monitor-status--offline'
      }`}
    >
      <span className="system-monitor-status-dot" aria-hidden />
      {formatOnline(online)}
    </span>
  )
}

function HeapBar({ memory }: { memory: MemoryReading }) {
  if (!memory.available || memory.usedRatio === null) return null
  const pct = Math.max(0, Math.min(100, Math.round(memory.usedRatio * 100)))
  return (
    <div
      className="system-monitor-heap-bar"
      role="meter"
      aria-label="JavaScript heap usage"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div
        className="system-monitor-heap-bar-fill"
        style={{ '--heap-pct': pct } as CSSProperties}
      />
    </div>
  )
}

function CompactSummary({ snapshot }: { snapshot: SystemMonitorSnapshot }) {
  const heapLabel = formatHeapSummary(snapshot.memory)
  const heapPercent = formatHeapPercent(snapshot.memory)
  const connectionLabel = snapshot.network.connectionSupported
    ? formatEffectiveType(snapshot.network.effectiveType)
    : 'Link info unavailable'

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
            System
          </p>
          <p className="type-nav mt-1.5 font-semibold text-text-primary">
            Browser runtime
          </p>
          <p className="type-description mt-1 text-text-secondary">
            Uptime {formatUptime(snapshot.pageUptimeMs)}
          </p>
        </div>
        <StatusPill online={snapshot.online} />
      </div>

      <div className="mt-3 space-y-2 border-t border-[var(--divider)] pt-2.5">
        <div className="system-monitor-compact-row">
          <p className="type-label text-text-secondary">Network</p>
          <p className="type-label truncate tabular-nums text-text-primary">
            {connectionLabel}
          </p>
        </div>
        <div className="system-monitor-compact-row">
          <p className="type-label text-text-secondary">JS heap</p>
          <p className="type-label truncate tabular-nums text-text-primary">
            {heapPercent ? `${heapLabel} · ${heapPercent}` : heapLabel}
          </p>
        </div>
        {snapshot.memory.available ? (
          <HeapBar memory={snapshot.memory} />
        ) : (
          <p className="type-badge text-text-muted">
            Heap API not available in this browser
          </p>
        )}
      </div>
    </>
  )
}

function DetailPanel({
  snapshot,
  onClose,
}: {
  snapshot: SystemMonitorSnapshot
  onClose: () => void
}) {
  const memoryHint =
    snapshot.memory.available
      ? 'Browser JavaScript heap — not total system RAM'
      : snapshot.memory.reason === 'unsupported'
        ? 'performance.memory is not exposed in this browser'
        : 'Heap values were present but invalid'

  const networkHint = snapshot.network.connectionSupported
    ? 'Estimated by the Network Information API'
    : 'Network Information API unavailable — online status only'

  return (
    <div
      className="weather-detail"
      role="dialog"
      aria-label="System Monitor details"
    >
      <header className="weather-detail-header">
        <div className="min-w-0">
          <p className="type-window font-semibold text-text-primary">
            System Monitor
          </p>
          <p className="type-label mt-0.5 text-text-soft">
            Browser-accessible runtime metrics only — no fabricated hardware
            stats.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close system monitor details"
          className="weather-icon-btn"
          onClick={onClose}
        >
          <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
        </button>
      </header>

      <div className="weather-detail-body scrollbar-thin">
        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Runtime</h3>
          <div className="weather-detail-grid">
            <MetricCell
              label="Page uptime"
              value={formatUptime(snapshot.pageUptimeMs)}
            />
            <MetricCell
              label="Visibility"
              value={formatVisibility(snapshot.visibilityState)}
            />
            <MetricCell
              label="Connectivity"
              value={formatOnline(snapshot.online)}
            />
          </div>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Memory</h3>
          <p className="type-badge mb-2 text-text-muted">{memoryHint}</p>
          {snapshot.memory.available ? (
            <>
              <div className="weather-detail-grid">
                <MetricCell
                  label="Used heap"
                  value={formatBytes(snapshot.memory.usedBytes)}
                />
                <MetricCell
                  label="Total heap"
                  value={formatBytes(snapshot.memory.totalBytes)}
                />
                {snapshot.memory.limitBytes !== null ? (
                  <MetricCell
                    label="Heap limit"
                    value={formatBytes(snapshot.memory.limitBytes)}
                  />
                ) : null}
                {formatHeapPercent(snapshot.memory) ? (
                  <MetricCell
                    label="Used of allocated"
                    value={formatHeapPercent(snapshot.memory) ?? '—'}
                  />
                ) : null}
              </div>
              <div className="mt-2">
                <HeapBar memory={snapshot.memory} />
              </div>
            </>
          ) : (
            <p className="type-label text-text-secondary">
              {snapshot.memory.reason === 'unsupported'
                ? 'Unsupported'
                : 'Unavailable'}
            </p>
          )}
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Network</h3>
          <p className="type-badge mb-2 text-text-muted">{networkHint}</p>
          <div className="weather-detail-grid">
            <MetricCell
              label="Status"
              value={formatOnline(snapshot.network.online)}
            />
            <MetricCell
              label="Effective type"
              value={
                snapshot.network.connectionSupported
                  ? formatEffectiveType(snapshot.network.effectiveType)
                  : 'Unavailable'
              }
            />
            <MetricCell
              label="Downlink"
              value={formatDownlink(snapshot.network.downlinkMbps)}
            />
            <MetricCell
              label="Round-trip"
              value={formatRtt(snapshot.network.rttMs)}
            />
          </div>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Browser environment</h3>
          <div className="weather-detail-grid">
            <MetricCell
              label="Browser"
              value={snapshot.environment.browserName}
            />
            <MetricCell
              label="Platform"
              value={snapshot.environment.platform ?? 'Unavailable'}
            />
            <MetricCell
              label="Viewport"
              value={`${snapshot.environment.viewportWidth}×${snapshot.environment.viewportHeight}`}
            />
            <MetricCell
              label="Pixel ratio"
              value={snapshot.environment.devicePixelRatio.toFixed(2)}
            />
          </div>
        </section>
      </div>
    </div>
  )
}

export default function SystemMonitorWidget() {
  const snapshot = useSystemMonitor()
  const [expanded, setExpanded] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!expanded) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      setExpanded(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  const openExpanded = () => setExpanded(true)

  const onWidgetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openExpanded()
    }
  }

  return (
    <div
      ref={rootRef}
      className="glass-widget os-widget os-widget--system-monitor overflow-hidden rounded-[var(--radius-lg)] text-text"
    >
      <div
        className="system-monitor-body p-3.5"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label="System Monitor summary. Activate for the full monitor view."
        onClick={openExpanded}
        onKeyDown={onWidgetKeyDown}
      >
        <CompactSummary snapshot={snapshot} />
      </div>

      <div className="weather-widget-actions flex items-center gap-1 border-t border-[var(--divider)] px-2 py-1.5">
        <button
          type="button"
          className="weather-chip-btn ml-auto"
          onClick={(event) => {
            event.stopPropagation()
            openExpanded()
          }}
        >
          Details
        </button>
      </div>

      {expanded ? (
        <div onClick={(event) => event.stopPropagation()}>
          <DetailPanel
            snapshot={snapshot}
            onClose={() => setExpanded(false)}
          />
        </div>
      ) : null}
    </div>
  )
}
