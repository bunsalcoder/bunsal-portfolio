import type {
  FocusTimerDurationLimits,
  FocusTimerMode,
  FocusTimerPreferences,
} from './types'

export const FOCUS_TIMER_STORAGE_KEY = 'os-focus-timer'
export const FOCUS_TIMER_STORE_VERSION = 1 as const

export const FOCUS_TIMER_DURATION_LIMITS: FocusTimerDurationLimits = {
  focusMinutes: { min: 1, max: 120 },
  shortBreakMinutes: { min: 1, max: 60 },
  longBreakMinutes: { min: 1, max: 90 },
  sessionsBeforeLongBreak: { min: 2, max: 12 },
}

export const DEFAULT_FOCUS_TIMER_PREFERENCES: FocusTimerPreferences = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  browserNotificationsEnabled: false,
}

export const FOCUS_TIMER_MODE_LABELS: Record<FocusTimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
}

export const MS_PER_MINUTE = 60_000
