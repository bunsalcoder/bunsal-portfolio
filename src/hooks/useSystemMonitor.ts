/**
 * Live System Monitor snapshot for the desktop widget.
 * Event-driven for online/offline/visibility/network/resize; tick only for
 * uptime + optional heap refresh while the tab is visible.
 */

import { useEffect, useState } from 'react'
import {
  SYSTEM_MONITOR_TICK_MS,
  createLiveSystemMonitorHost,
  getNavigatorConnection,
  sampleSystemMonitor,
  subscribeSystemMonitor,
  type SystemMonitorSnapshot,
} from '../os/systemMonitor'

function readSnapshot(): SystemMonitorSnapshot {
  return sampleSystemMonitor(createLiveSystemMonitorHost())
}

export function useSystemMonitor(): SystemMonitorSnapshot {
  const [snapshot, setSnapshot] = useState<SystemMonitorSnapshot>(() =>
    readSnapshot(),
  )

  useEffect(() => {
    const refresh = () => {
      setSnapshot(readSnapshot())
    }

    const subscription = subscribeSystemMonitor({
      onUpdate: refresh,
      intervalMs: SYSTEM_MONITOR_TICK_MS,
      connection: getNavigatorConnection(),
    })

    return () => subscription.stop()
  }, [])

  return snapshot
}
