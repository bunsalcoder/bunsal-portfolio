/**
 * Event + timer subscription for System Monitor updates.
 * Uses browser events for online/offline/visibility/network/resize and a
 * visibility-aware interval for uptime / memory refresh — never a continuous
 * PerformanceObserver loop.
 */

import { startVisibilityAwareInterval } from '../worldClock/timer'
import type { NetworkConnectionLike } from './types'

export const SYSTEM_MONITOR_TICK_MS = 1000

export type SystemMonitorSubscription = {
  stop: () => void
}

export type SystemMonitorSubscribeOptions = {
  onUpdate: () => void
  intervalMs?: number
  windowRef?: Window
  documentRef?: Document
  connection?: NetworkConnectionLike | null
  setIntervalFn?: typeof window.setInterval
  clearIntervalFn?: typeof window.clearInterval
}

/**
 * Wire online/offline, visibility, connection `change`, resize, and a
 * visibility-aware tick. Call `stop()` to remove every listener and timer.
 */
export function subscribeSystemMonitor(
  options: SystemMonitorSubscribeOptions,
): SystemMonitorSubscription {
  const win = options.windowRef ?? window
  const doc = options.documentRef ?? document
  const connection = options.connection ?? null
  const onUpdate = options.onUpdate
  const intervalMs = options.intervalMs ?? SYSTEM_MONITOR_TICK_MS

  const onOnline = () => onUpdate()
  const onOffline = () => onUpdate()
  const onVisibility = () => onUpdate()
  const onConnectionChange = () => onUpdate()
  const onResize = () => onUpdate()

  win.addEventListener('online', onOnline)
  win.addEventListener('offline', onOffline)
  doc.addEventListener('visibilitychange', onVisibility)
  win.addEventListener('resize', onResize)

  let connectionListening = false
  if (
    connection &&
    typeof connection.addEventListener === 'function' &&
    typeof connection.removeEventListener === 'function'
  ) {
    connection.addEventListener('change', onConnectionChange)
    connectionListening = true
  }

  const ticker = startVisibilityAwareInterval(onUpdate, intervalMs, {
    documentRef: doc,
    setIntervalFn: options.setIntervalFn,
    clearIntervalFn: options.clearIntervalFn,
  })

  return {
    stop: () => {
      ticker.stop()
      win.removeEventListener('online', onOnline)
      win.removeEventListener('offline', onOffline)
      doc.removeEventListener('visibilitychange', onVisibility)
      win.removeEventListener('resize', onResize)
      if (connectionListening && connection?.removeEventListener) {
        connection.removeEventListener('change', onConnectionChange)
      }
    },
  }
}
