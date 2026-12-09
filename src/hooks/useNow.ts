/**
 * Shared wall-clock ticker for desktop chrome / widgets.
 * One interval per consumer; pauses while the tab is hidden and
 * resyncs immediately when the tab becomes visible again.
 */

import { useEffect, useState } from 'react'
import { startVisibilityAwareInterval } from '../os/worldClock/timer'

export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const handle = startVisibilityAwareInterval(
      () => setNow(new Date()),
      intervalMs,
    )
    return () => handle.stop()
  }, [intervalMs])

  return now
}
