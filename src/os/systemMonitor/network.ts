/**
 * Online status + optional Network Information API fields.
 */

import type {
  EffectiveConnectionType,
  NetworkConnectionLike,
  NetworkReading,
} from './types'

const EFFECTIVE_TYPES = new Set<EffectiveConnectionType>([
  'slow-2g',
  '2g',
  '3g',
  '4g',
])

function parseEffectiveType(value: unknown): EffectiveConnectionType | null {
  if (typeof value !== 'string') return null
  return EFFECTIVE_TYPES.has(value as EffectiveConnectionType)
    ? (value as EffectiveConnectionType)
    : null
}

function parseFiniteNumber(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null
  }
  return value
}

export function readNetworkConnection(
  online: boolean,
  connection: NetworkConnectionLike | null | undefined,
): NetworkReading {
  if (!connection || typeof connection !== 'object') {
    return {
      online,
      connectionSupported: false,
      effectiveType: null,
      downlinkMbps: null,
      rttMs: null,
      saveData: null,
    }
  }

  const effectiveType = parseEffectiveType(connection.effectiveType)
  const downlinkMbps = parseFiniteNumber(connection.downlink)
  const rttMs = parseFiniteNumber(connection.rtt)
  const saveData =
    typeof connection.saveData === 'boolean' ? connection.saveData : null

  const connectionSupported =
    effectiveType !== null ||
    downlinkMbps !== null ||
    rttMs !== null ||
    saveData !== null

  return {
    online,
    connectionSupported,
    effectiveType,
    downlinkMbps,
    rttMs,
    saveData,
  }
}

/** Resolve `navigator.connection` / moz / webkit when present. */
export function getNavigatorConnection(
  nav: Navigator | null | undefined = typeof navigator !== 'undefined'
    ? navigator
    : null,
): NetworkConnectionLike | null {
  if (!nav) return null
  const extended = nav as Navigator & {
    connection?: NetworkConnectionLike
    mozConnection?: NetworkConnectionLike
    webkitConnection?: NetworkConnectionLike
  }
  return (
    extended.connection ??
    extended.mozConnection ??
    extended.webkitConnection ??
    null
  )
}
