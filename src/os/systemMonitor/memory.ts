/**
 * Honest Chrome `performance.memory` reader.
 * Returns unsupported/invalid — never fabricates heap sizes.
 */

import type { MemoryReading, PerformanceMemoryLike } from './types'

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

/**
 * Parse a memory reading from a `performance.memory`-like object.
 * Requires finite, non-negative used + total with total > 0.
 */
export function readMemory(memory: PerformanceMemoryLike | null | undefined): MemoryReading {
  if (!memory || typeof memory !== 'object') {
    return { available: false, reason: 'unsupported' }
  }

  const used = memory.usedJSHeapSize
  const total = memory.totalJSHeapSize
  const limit = memory.jsHeapSizeLimit

  if (!isFiniteNonNegative(used) || !isFiniteNonNegative(total) || total <= 0) {
    return { available: false, reason: 'invalid' }
  }

  const limitBytes = isFiniteNonNegative(limit) && limit > 0 ? limit : null
  const usedRatio = used / total

  return {
    available: true,
    usedBytes: used,
    totalBytes: total,
    limitBytes,
    usedRatio: Number.isFinite(usedRatio) ? usedRatio : null,
  }
}

/** Read from the live `performance` object when the non-standard API exists. */
export function readPerformanceMemory(
  performanceRef: Performance | null | undefined = typeof performance !== 'undefined'
    ? performance
    : null,
): MemoryReading {
  if (!performanceRef) return { available: false, reason: 'unsupported' }
  const candidate = (
    performanceRef as Performance & { memory?: PerformanceMemoryLike }
  ).memory
  if (!candidate) return { available: false, reason: 'unsupported' }
  return readMemory(candidate)
}
