/**
 * Display helpers for System Monitor metrics.
 */

import type { EffectiveConnectionType, MemoryReading } from './types'

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'] as const

/** Format a byte count with a compact binary-ish unit (1024-based). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  let value = bytes
  let unitIndex = 0
  while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  const digits = value >= 10 ? 0 : 1
  return `${value.toFixed(digits)} ${BYTE_UNITS[unitIndex]}`
}

/**
 * Format page uptime as `Xm Ys`, `Xh Ym`, or `Xd Xh` depending on magnitude.
 */
export function formatUptime(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  const totalSeconds = Math.floor(ms / 1000)
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
  return `${seconds}s`
}

export function formatEffectiveType(
  type: EffectiveConnectionType | null,
): string {
  if (!type) return 'Unavailable'
  switch (type) {
    case 'slow-2g':
      return 'Slow 2G'
    case '2g':
      return '2G'
    case '3g':
      return '3G'
    case '4g':
      return '4G'
    default: {
      const _exhaustive: never = type
      return _exhaustive
    }
  }
}

export function formatDownlink(mbps: number | null): string {
  if (mbps === null || !Number.isFinite(mbps)) return 'Unavailable'
  const digits = mbps >= 10 ? 0 : 1
  return `${mbps.toFixed(digits)} Mbps`
}

export function formatRtt(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return 'Unavailable'
  return `${Math.round(ms)} ms`
}

export function formatHeapSummary(memory: MemoryReading): string {
  if (!memory.available) {
    return memory.reason === 'unsupported' ? 'Unsupported' : 'Unavailable'
  }
  return `${formatBytes(memory.usedBytes)} / ${formatBytes(memory.totalBytes)}`
}

export function formatHeapPercent(memory: MemoryReading): string | null {
  if (!memory.available || memory.usedRatio === null) return null
  return `${Math.round(memory.usedRatio * 100)}%`
}

export function formatVisibility(state: DocumentVisibilityState): string {
  switch (state) {
    case 'visible':
      return 'Visible'
    case 'hidden':
      return 'Hidden'
    default:
      return state
  }
}

export function formatOnline(online: boolean): string {
  return online ? 'Online' : 'Offline'
}
