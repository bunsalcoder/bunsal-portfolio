/**
 * Single shared interval that pauses while the document is hidden and
 * resyncs immediately on visibility restore. Used by the World Clock ticker.
 */

export type VisibilityAwareInterval = {
  stop: () => void
}

export function startVisibilityAwareInterval(
  onTick: () => void,
  intervalMs: number,
  options?: {
    documentRef?: Document
    setIntervalFn?: typeof window.setInterval
    clearIntervalFn?: typeof window.clearInterval
  },
): VisibilityAwareInterval {
  const doc = options?.documentRef ?? document
  const setIntervalFn = options?.setIntervalFn ?? window.setInterval.bind(window)
  const clearIntervalFn =
    options?.clearIntervalFn ?? window.clearInterval.bind(window)

  let intervalId: ReturnType<typeof setIntervalFn> | null = null

  const stopTimer = () => {
    if (intervalId !== null) {
      clearIntervalFn(intervalId)
      intervalId = null
    }
  }

  const startTimer = () => {
    onTick()
    stopTimer()
    intervalId = setIntervalFn(() => {
      onTick()
    }, intervalMs)
  }

  const onVisibility = () => {
    if (doc.hidden) {
      stopTimer()
      return
    }
    startTimer()
  }

  if (!doc.hidden) startTimer()
  doc.addEventListener('visibilitychange', onVisibility)

  return {
    stop: () => {
      stopTimer()
      doc.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
