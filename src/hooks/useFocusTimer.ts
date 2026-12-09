/**
 * Focus Timer hook — deadline-based countdown with persistence and
 * exactly-once completion notifications.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useNotifications } from '../os/NotificationContext'
import {
  buildCompletionNotification,
  clearPendingNotification,
  deriveRemainingMs,
  formatCountdown,
  formatTotalFocusTime,
  getBrowserNotificationPermission,
  markCompletionNotified,
  modeLabel,
  pauseTimer,
  progressRatio,
  readFocusTimerStore,
  reconcileFocusTimer,
  requestBrowserNotificationPermission,
  resetTimer,
  resumeTimer,
  showBrowserCompletionNotification,
  startTimer,
  switchMode,
  updatePreferences,
  wasCompletionNotified,
  writeFocusTimerStore,
  type FocusTimerCompletion,
  type FocusTimerMode,
  type FocusTimerPreferencesInput,
  type FocusTimerStore,
  type FocusTimerValidationError,
} from '../os/focusTimer'
import { startVisibilityAwareInterval } from '../os/worldClock/timer'

const TICK_MS = 250

function nowMs() {
  return Date.now()
}

function loadAndReconcile(): FocusTimerStore {
  const loaded = readFocusTimerStore()
  const { store } = reconcileFocusTimer(loaded, nowMs())
  writeFocusTimerStore(store)
  return store
}

export function useFocusTimer() {
  const { push } = useNotifications()
  const storeRef = useRef<FocusTimerStore | null>(null)

  const [store, setStore] = useState<FocusTimerStore>(() => loadAndReconcile())

  const [displayNow, setDisplayNow] = useState(() => nowMs())
  const [browserPermission, setBrowserPermission] = useState(
    getBrowserNotificationPermission,
  )

  useEffect(() => {
    storeRef.current = store
  }, [store])

  const persist = useCallback((next: FocusTimerStore) => {
    storeRef.current = next
    setStore(next)
    writeFocusTimerStore(next)
  }, [])

  const deliverPendingNotification = useCallback(
    (current: FocusTimerStore) => {
      const pending = current.pendingNotification
      if (!pending) return current

      if (!wasCompletionNotified(pending.runId)) {
        markCompletionNotified(pending.runId)
        push(buildCompletionNotification(pending))
        if (current.preferences.browserNotificationsEnabled) {
          showBrowserCompletionNotification(pending)
        }
      }

      const cleared = clearPendingNotification(current)
      writeFocusTimerStore(cleared)
      return cleared
    },
    [push],
  )

  // Deliver any pending completion notification after mount / reconcile.
  useEffect(() => {
    const current = storeRef.current
    if (!current?.pendingNotification) return
    const next = deliverPendingNotification(current)
    if (next !== current) {
      storeRef.current = next
      setStore(next)
    }
  }, [store.pendingNotification, deliverPendingNotification])

  const applyReconcile = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const { store: reconciled } = reconcileFocusTimer(current, nowMs())
    const withDelivery = deliverPendingNotification(reconciled)
    if (withDelivery !== current) {
      persist(withDelivery)
    }
    setDisplayNow(nowMs())
  }, [deliverPendingNotification, persist])

  // Visibility / focus resync while a timer may be running.
  useEffect(() => {
    const onVisible = () => {
      applyReconcile()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [applyReconcile])

  // Accurate display ticker while running (pauses when tab hidden).
  useEffect(() => {
    if (store.session.status !== 'running') return

    const handle = startVisibilityAwareInterval(() => {
      const current = storeRef.current
      if (!current || current.session.status !== 'running') return
      const remaining = deriveRemainingMs(current.session, nowMs())
      if (remaining <= 0) {
        applyReconcile()
        return
      }
      setDisplayNow(nowMs())
    }, TICK_MS)

    return () => handle.stop()
  }, [store.session.status, applyReconcile])

  const start = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const next = startTimer(current, nowMs())
    persist(next)
    setDisplayNow(nowMs())
  }, [persist])

  const pause = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const next = pauseTimer(current, nowMs())
    persist(next)
    setDisplayNow(nowMs())
  }, [persist])

  const resume = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const next = resumeTimer(current, nowMs())
    persist(next)
    setDisplayNow(nowMs())
  }, [persist])

  const reset = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const next = resetTimer(current)
    persist(next)
    setDisplayNow(nowMs())
  }, [persist])

  const setMode = useCallback(
    (mode: FocusTimerMode) => {
      const current = storeRef.current
      if (!current) return
      const next = switchMode(current, mode)
      persist(next)
      setDisplayNow(nowMs())
    },
    [persist],
  )

  const setPreferences = useCallback(
    (
      patch: FocusTimerPreferencesInput,
    ): FocusTimerValidationError | null => {
      const current = storeRef.current
      if (!current) return null
      const { store: next, error } = updatePreferences(current, patch)
      if (error) return error
      persist(next)
      setDisplayNow(nowMs())
      return null
    },
    [persist],
  )

  const enableBrowserNotifications = useCallback(async () => {
    const permission = await requestBrowserNotificationPermission()
    setBrowserPermission(permission)
    if (permission === 'granted') {
      const current = storeRef.current
      if (!current) return permission
      const { store: next } = updatePreferences(current, {
        browserNotificationsEnabled: true,
      })
      persist(next)
    }
    return permission
  }, [persist])

  const disableBrowserNotifications = useCallback(() => {
    const current = storeRef.current
    if (!current) return
    const { store: next } = updatePreferences(current, {
      browserNotificationsEnabled: false,
    })
    persist(next)
  }, [persist])

  const remainingMs = deriveRemainingMs(store.session, displayNow)
  const progress = progressRatio(store.session, displayNow)
  const cycleTarget = store.preferences.sessionsBeforeLongBreak

  return {
    preferences: store.preferences,
    session: store.session,
    stats: store.stats,
    remainingMs,
    progress,
    countdownLabel: formatCountdown(remainingMs),
    modeLabel: modeLabel(store.session.mode),
    totalFocusLabel: formatTotalFocusTime(store.stats.totalFocusMs),
    cycleProgress: store.stats.cycleProgress,
    cycleTarget,
    browserPermission,
    start,
    pause,
    resume,
    reset,
    setMode,
    setPreferences,
    enableBrowserNotifications,
    disableBrowserNotifications,
  }
}

// Re-export completion type for tests / consumers.
export type { FocusTimerCompletion }
