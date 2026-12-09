/**
 * Assemble a System Monitor snapshot from a host environment.
 * Pure aside from values supplied by the host — easy to unit test.
 */

import { buildBrowserEnvironment } from './browser'
import { readMemory } from './memory'
import { readNetworkConnection } from './network'
import type { SystemMonitorHost, SystemMonitorSnapshot } from './types'

export function createLiveSystemMonitorHost(
  win: Window | null | undefined = typeof window !== 'undefined' ? window : null,
  nav: Navigator | null | undefined = typeof navigator !== 'undefined'
    ? navigator
    : null,
  doc: Document | null | undefined = typeof document !== 'undefined'
    ? document
    : null,
): SystemMonitorHost {
  const performanceRef =
    win && 'performance' in win
      ? (win.performance as Performance & {
          memory?: SystemMonitorHost['memory']
        })
      : typeof performance !== 'undefined'
        ? (performance as Performance & {
            memory?: SystemMonitorHost['memory']
          })
        : null

  const extendedNav = nav as
    | (Navigator & {
        connection?: SystemMonitorHost['connection']
        mozConnection?: SystemMonitorHost['connection']
        webkitConnection?: SystemMonitorHost['connection']
        userAgentData?: { platform?: string }
      })
    | null

  const platform =
    extendedNav?.userAgentData?.platform?.trim() ||
    extendedNav?.platform?.trim() ||
    null

  return {
    nowMs: () =>
      performanceRef && typeof performanceRef.now === 'function'
        ? performanceRef.now()
        : Date.now(),
    online: typeof nav?.onLine === 'boolean' ? nav.onLine : true,
    visibilityState: doc?.visibilityState ?? 'visible',
    userAgent: nav?.userAgent ?? '',
    platform,
    viewportWidth: win?.innerWidth ?? 0,
    viewportHeight: win?.innerHeight ?? 0,
    devicePixelRatio: win?.devicePixelRatio ?? 1,
    memory: performanceRef?.memory ?? null,
    connection:
      extendedNav?.connection ??
      extendedNav?.mozConnection ??
      extendedNav?.webkitConnection ??
      null,
  }
}

export function sampleSystemMonitor(
  host: SystemMonitorHost,
): SystemMonitorSnapshot {
  const memory = readMemory(host.memory)
  const network = readNetworkConnection(host.online, host.connection)
  const environment = buildBrowserEnvironment({
    userAgent: host.userAgent,
    platform: host.platform,
    viewportWidth: host.viewportWidth,
    viewportHeight: host.viewportHeight,
    devicePixelRatio: host.devicePixelRatio,
  })

  return {
    pageUptimeMs: Math.max(0, host.nowMs()),
    visibilityState: host.visibilityState,
    online: host.online,
    memory,
    network,
    environment,
    sampledAt: Date.now(),
  }
}
