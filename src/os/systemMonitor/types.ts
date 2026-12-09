/**
 * Browser-accessible runtime / connectivity metrics for the System Monitor widget.
 * Never invents CPU, GPU, disk, or physical RAM values.
 */

export type EffectiveConnectionType =
  | 'slow-2g'
  | '2g'
  | '3g'
  | '4g'

export type MemoryReading =
  | {
      available: true
      /** Bytes currently used by the JS heap. */
      usedBytes: number
      /** Bytes currently allocated to the JS heap. */
      totalBytes: number
      /** Heap size limit when the browser reports one. */
      limitBytes: number | null
      /** usedBytes / totalBytes when both are valid and total > 0. */
      usedRatio: number | null
    }
  | {
      available: false
      reason: 'unsupported' | 'invalid'
    }

export type NetworkReading = {
  online: boolean
  /** True when Network Information API fields are present. */
  connectionSupported: boolean
  effectiveType: EffectiveConnectionType | null
  /** Estimated downlink in megabits per second. */
  downlinkMbps: number | null
  /** Estimated round-trip time in milliseconds. */
  rttMs: number | null
  saveData: boolean | null
}

export type BrowserEnvironment = {
  /** Best-effort browser product name; "Unknown" when unreliable. */
  browserName: string
  /** navigator.platform / userAgentData.platform when available. */
  platform: string | null
  viewportWidth: number
  viewportHeight: number
  devicePixelRatio: number
}

export type SystemMonitorSnapshot = {
  /** Milliseconds since this document's navigation time origin. */
  pageUptimeMs: number
  visibilityState: DocumentVisibilityState
  online: boolean
  memory: MemoryReading
  network: NetworkReading
  environment: BrowserEnvironment
  sampledAt: number
}

/** Minimal Chrome `performance.memory` shape (non-standard). */
export type PerformanceMemoryLike = {
  usedJSHeapSize?: unknown
  totalJSHeapSize?: unknown
  jsHeapSizeLimit?: unknown
}

/** Minimal Network Information API shape. */
export type NetworkConnectionLike = {
  effectiveType?: unknown
  downlink?: unknown
  rtt?: unknown
  saveData?: unknown
  addEventListener?: (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => void
  removeEventListener?: (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ) => void
}

export type SystemMonitorHost = {
  nowMs: () => number
  online: boolean
  visibilityState: DocumentVisibilityState
  userAgent: string
  platform: string | null
  viewportWidth: number
  viewportHeight: number
  devicePixelRatio: number
  memory: PerformanceMemoryLike | null
  connection: NetworkConnectionLike | null
}
