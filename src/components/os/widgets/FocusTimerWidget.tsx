import {
  faPause,
  faPlay,
  faRotateLeft,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useFocusTimer } from '../../../hooks/useFocusTimer'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import {
  FOCUS_TIMER_DURATION_LIMITS,
  FOCUS_TIMER_MODE_LABELS,
  modeAccentClass,
  type FocusTimerMode,
} from '../../../os/focusTimer'

const MODES: FocusTimerMode[] = ['focus', 'shortBreak', 'longBreak']

const RING_SIZE = 112
const RING_STROKE = 7
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const DETAIL_RING_SIZE = 168
const DETAIL_RING_STROKE = 9
const DETAIL_RING_RADIUS = (DETAIL_RING_SIZE - DETAIL_RING_STROKE) / 2
const DETAIL_RING_CIRCUMFERENCE = 2 * Math.PI * DETAIL_RING_RADIUS

function CircularProgress({
  progress,
  label,
  size,
  stroke,
  radius,
  circumference,
  reducedMotion,
  mode,
}: {
  progress: number
  label: string
  size: number
  stroke: number
  radius: number
  circumference: number
  reducedMotion: boolean
  mode: FocusTimerMode
}) {
  const clamped = Math.min(1, Math.max(0, progress))
  const offset = circumference * (1 - clamped)
  const center = size / 2

  return (
    <div
      className={`focus-timer-ring ${modeAccentClass(mode)}`}
      style={
        {
          '--focus-ring-size': `${size}px`,
        } as CSSProperties
      }
      role="meter"
      aria-label="Session progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
    >
      <svg
        className="focus-timer-ring-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden
      >
        <circle
          className="focus-timer-ring-track"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className="focus-timer-ring-progress"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: reducedMotion
              ? 'none'
              : 'stroke-dashoffset var(--duration-normal) var(--ease-out)',
          }}
        />
      </svg>
      <div className="focus-timer-ring-label">
        <p className="focus-timer-countdown tabular-nums">{label}</p>
      </div>
    </div>
  )
}

function CompactSummary({
  modeLabel,
  countdownLabel,
  progress,
  mode,
  completedFocusSessions,
  status,
  onStartPause,
  onReset,
  reducedMotion,
}: {
  modeLabel: string
  countdownLabel: string
  progress: number
  mode: FocusTimerMode
  completedFocusSessions: number
  status: 'idle' | 'running' | 'paused'
  onStartPause: () => void
  onReset: () => void
  reducedMotion: boolean
}) {
  const primaryLabel =
    status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
            Focus Timer
          </p>
          <p className="type-nav mt-1.5 font-semibold text-text-primary">
            {modeLabel}
          </p>
          <p className="type-description mt-1 text-text-secondary">
            {completedFocusSessions} focus session
            {completedFocusSessions === 1 ? '' : 's'} completed
          </p>
        </div>
      </div>

      <div className="focus-timer-compact-main">
        <CircularProgress
          progress={progress}
          label={countdownLabel}
          size={RING_SIZE}
          stroke={RING_STROKE}
          radius={RING_RADIUS}
          circumference={RING_CIRCUMFERENCE}
          reducedMotion={reducedMotion}
          mode={mode}
        />
        <div className="focus-timer-compact-controls">
          <button
            type="button"
            className="focus-timer-control focus-timer-control--primary"
            aria-label={primaryLabel}
            onClick={(event) => {
              event.stopPropagation()
              onStartPause()
            }}
          >
            <FontAwesomeIcon
              icon={status === 'running' ? faPause : faPlay}
              className="text-[11px]"
            />
            <span>{primaryLabel}</span>
          </button>
          <button
            type="button"
            className="focus-timer-control"
            aria-label="Reset timer"
            onClick={(event) => {
              event.stopPropagation()
              onReset()
            }}
          >
            <FontAwesomeIcon icon={faRotateLeft} className="text-[11px]" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </>
  )
}

function DetailPanel({
  timer,
  onClose,
  reducedMotion,
}: {
  timer: ReturnType<typeof useFocusTimer>
  onClose: () => void
  reducedMotion: boolean
}) {
  const formId = useId()
  const prefsKey = [
    timer.preferences.focusMinutes,
    timer.preferences.shortBreakMinutes,
    timer.preferences.longBreakMinutes,
    timer.preferences.sessionsBeforeLongBreak,
  ].join(':')
  const [draftPrefs, setDraftPrefs] = useState({
    key: prefsKey,
    focusMinutes: String(timer.preferences.focusMinutes),
    shortBreakMinutes: String(timer.preferences.shortBreakMinutes),
    longBreakMinutes: String(timer.preferences.longBreakMinutes),
    sessionsBeforeLongBreak: String(
      timer.preferences.sessionsBeforeLongBreak,
    ),
  })
  const [prefsError, setPrefsError] = useState<string | null>(null)
  const [notifyFeedback, setNotifyFeedback] = useState<string | null>(null)

  const focusMinutes =
    draftPrefs.key === prefsKey
      ? draftPrefs.focusMinutes
      : String(timer.preferences.focusMinutes)
  const shortBreakMinutes =
    draftPrefs.key === prefsKey
      ? draftPrefs.shortBreakMinutes
      : String(timer.preferences.shortBreakMinutes)
  const longBreakMinutes =
    draftPrefs.key === prefsKey
      ? draftPrefs.longBreakMinutes
      : String(timer.preferences.longBreakMinutes)
  const sessionsBeforeLongBreak =
    draftPrefs.key === prefsKey
      ? draftPrefs.sessionsBeforeLongBreak
      : String(timer.preferences.sessionsBeforeLongBreak)

  const primaryLabel =
    timer.session.status === 'running'
      ? 'Pause'
      : timer.session.status === 'paused'
        ? 'Resume'
        : 'Start'

  const onPrimary = () => {
    if (timer.session.status === 'running') timer.pause()
    else if (timer.session.status === 'paused') timer.resume()
    else timer.start()
  }

  const onSavePrefs = (event: FormEvent) => {
    event.preventDefault()
    const error = timer.setPreferences({
      focusMinutes: Number(focusMinutes),
      shortBreakMinutes: Number(shortBreakMinutes),
      longBreakMinutes: Number(longBreakMinutes),
      sessionsBeforeLongBreak: Number(sessionsBeforeLongBreak),
    })
    if (error) {
      setPrefsError('Use whole minutes within the allowed ranges.')
      return
    }
    setPrefsError(null)
    setDraftPrefs({
      key: [
        Number(focusMinutes),
        Number(shortBreakMinutes),
        Number(longBreakMinutes),
        Number(sessionsBeforeLongBreak),
      ].join(':'),
      focusMinutes,
      shortBreakMinutes,
      longBreakMinutes,
      sessionsBeforeLongBreak,
    })
  }

  const updateDraft = (
    field:
      | 'focusMinutes'
      | 'shortBreakMinutes'
      | 'longBreakMinutes'
      | 'sessionsBeforeLongBreak',
    value: string,
  ) => {
    setDraftPrefs({
      key: prefsKey,
      focusMinutes,
      shortBreakMinutes,
      longBreakMinutes,
      sessionsBeforeLongBreak,
      [field]: value,
    })
  }

  return (
    <div
      className="weather-detail"
      role="dialog"
      aria-label="Focus Timer details"
    >
      <div className="weather-detail-header">
        <div className="min-w-0">
          <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
            Focus Timer
          </p>
          <h3 className="type-nav mt-1 font-semibold text-text-primary">
            {timer.modeLabel}
          </h3>
        </div>
        <button
          type="button"
          className="weather-icon-btn"
          aria-label="Close Focus Timer details"
          onClick={onClose}
        >
          <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
        </button>
      </div>

      <div className="weather-detail-body scrollbar-thin">
        <section className="weather-detail-section focus-timer-detail-hero">
          <CircularProgress
            progress={timer.progress}
            label={timer.countdownLabel}
            size={DETAIL_RING_SIZE}
            stroke={DETAIL_RING_STROKE}
            radius={DETAIL_RING_RADIUS}
            circumference={DETAIL_RING_CIRCUMFERENCE}
            reducedMotion={reducedMotion}
            mode={timer.session.mode}
          />

          <div
            className="focus-timer-mode-tabs"
            role="tablist"
            aria-label="Timer mode"
          >
            {MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={timer.session.mode === mode}
                className={`focus-timer-mode-tab${
                  timer.session.mode === mode
                    ? ' focus-timer-mode-tab--active'
                    : ''
                }`}
                onClick={() => timer.setMode(mode)}
              >
                {FOCUS_TIMER_MODE_LABELS[mode]}
              </button>
            ))}
          </div>

          <div className="focus-timer-detail-controls">
            <button
              type="button"
              className="focus-timer-control focus-timer-control--primary"
              onClick={onPrimary}
            >
              <FontAwesomeIcon
                icon={
                  timer.session.status === 'running' ? faPause : faPlay
                }
                className="text-[11px]"
              />
              <span>{primaryLabel}</span>
            </button>
            <button
              type="button"
              className="focus-timer-control"
              onClick={() => timer.reset()}
            >
              <FontAwesomeIcon icon={faRotateLeft} className="text-[11px]" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Session</h3>
          <div className="weather-detail-grid">
            <div className="system-monitor-metric">
              <p className="type-badge text-text-soft">Cycle</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {timer.cycleProgress}/{timer.cycleTarget}
              </p>
            </div>
            <div className="system-monitor-metric">
              <p className="type-badge text-text-soft">Focus sessions</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {timer.stats.completedFocusSessions}
              </p>
            </div>
            <div className="system-monitor-metric">
              <p className="type-badge text-text-soft">Total focus</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {timer.totalFocusLabel}
              </p>
            </div>
            <div className="system-monitor-metric">
              <p className="type-badge text-text-soft">Status</p>
              <p className="type-nav font-semibold text-text-primary">
                {timer.session.status === 'running'
                  ? 'Running'
                  : timer.session.status === 'paused'
                    ? 'Paused'
                    : 'Ready'}
              </p>
            </div>
          </div>
          <p className="type-badge mt-2 text-text-muted">
            After {timer.cycleTarget} focus sessions, a long break is
            recommended. Incomplete sessions are never counted.
          </p>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Durations</h3>
          <form
            id={formId}
            className="focus-timer-prefs"
            onSubmit={onSavePrefs}
          >
            <label className="focus-timer-pref-field">
              <span className="type-badge text-text-soft">Focus (min)</span>
              <input
                type="number"
                inputMode="numeric"
                min={FOCUS_TIMER_DURATION_LIMITS.focusMinutes.min}
                max={FOCUS_TIMER_DURATION_LIMITS.focusMinutes.max}
                value={focusMinutes}
                onChange={(event) =>
                  updateDraft('focusMinutes', event.target.value)
                }
                className="focus-timer-pref-input"
              />
            </label>
            <label className="focus-timer-pref-field">
              <span className="type-badge text-text-soft">Short break</span>
              <input
                type="number"
                inputMode="numeric"
                min={FOCUS_TIMER_DURATION_LIMITS.shortBreakMinutes.min}
                max={FOCUS_TIMER_DURATION_LIMITS.shortBreakMinutes.max}
                value={shortBreakMinutes}
                onChange={(event) =>
                  updateDraft('shortBreakMinutes', event.target.value)
                }
                className="focus-timer-pref-input"
              />
            </label>
            <label className="focus-timer-pref-field">
              <span className="type-badge text-text-soft">Long break</span>
              <input
                type="number"
                inputMode="numeric"
                min={FOCUS_TIMER_DURATION_LIMITS.longBreakMinutes.min}
                max={FOCUS_TIMER_DURATION_LIMITS.longBreakMinutes.max}
                value={longBreakMinutes}
                onChange={(event) =>
                  updateDraft('longBreakMinutes', event.target.value)
                }
                className="focus-timer-pref-input"
              />
            </label>
            <label className="focus-timer-pref-field">
              <span className="type-badge text-text-soft">Sessions / cycle</span>
              <input
                type="number"
                inputMode="numeric"
                min={FOCUS_TIMER_DURATION_LIMITS.sessionsBeforeLongBreak.min}
                max={FOCUS_TIMER_DURATION_LIMITS.sessionsBeforeLongBreak.max}
                value={sessionsBeforeLongBreak}
                onChange={(event) =>
                  updateDraft('sessionsBeforeLongBreak', event.target.value)
                }
                className="focus-timer-pref-input"
              />
            </label>
            {prefsError ? (
              <p className="type-badge text-[var(--error)]">{prefsError}</p>
            ) : null}
            <button type="submit" className="weather-chip-btn">
              Save durations
            </button>
          </form>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Notifications</h3>
          <p className="type-description text-text-secondary">
            In-app alerts always appear in Notification Center when a session
            ends. Optional browser alerts require permission and only work while
            this tab is open.
          </p>
          {timer.preferences.browserNotificationsEnabled &&
          timer.browserPermission === 'granted' ? (
            <button
              type="button"
              className="weather-chip-btn mt-2"
              onClick={() => {
                timer.disableBrowserNotifications()
                setNotifyFeedback('Browser alerts turned off.')
              }}
            >
              Disable browser alerts
            </button>
          ) : (
            <button
              type="button"
              className="weather-chip-btn mt-2"
              onClick={() => {
                void timer.enableBrowserNotifications().then((permission) => {
                  if (permission === 'granted') {
                    setNotifyFeedback(
                      'Browser alerts enabled while this tab is open.',
                    )
                  } else if (permission === 'denied') {
                    setNotifyFeedback('Notification permission was denied.')
                  } else if (permission === 'unsupported') {
                    setNotifyFeedback(
                      'Notifications are not available in this browser.',
                    )
                  } else {
                    setNotifyFeedback('Permission was not granted yet.')
                  }
                })
              }}
            >
              Enable browser alerts
            </button>
          )}
          {notifyFeedback ? (
            <p className="type-badge mt-2 text-text-muted">{notifyFeedback}</p>
          ) : null}
        </section>
      </div>
    </div>
  )
}

export default function FocusTimerWidget() {
  const timer = useFocusTimer()
  const reducedMotion = useOsReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!expanded) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      setExpanded(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  const openExpanded = () => setExpanded(true)

  const onWidgetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openExpanded()
    }
  }

  const onStartPause = () => {
    if (timer.session.status === 'running') timer.pause()
    else if (timer.session.status === 'paused') timer.resume()
    else timer.start()
  }

  return (
    <div
      ref={rootRef}
      className="glass-widget os-widget os-widget--focus-timer overflow-hidden rounded-[var(--radius-lg)] text-text"
    >
      <div
        className="focus-timer-body p-3.5"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label="Focus Timer summary. Activate for the full timer view."
        onClick={openExpanded}
        onKeyDown={onWidgetKeyDown}
      >
        <CompactSummary
          modeLabel={timer.modeLabel}
          countdownLabel={timer.countdownLabel}
          progress={timer.progress}
          mode={timer.session.mode}
          completedFocusSessions={timer.stats.completedFocusSessions}
          status={timer.session.status}
          onStartPause={onStartPause}
          onReset={() => timer.reset()}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="weather-widget-actions flex items-center gap-1 border-t border-[var(--divider)] px-2 py-1.5">
        <button
          type="button"
          className="weather-chip-btn ml-auto"
          onClick={(event) => {
            event.stopPropagation()
            openExpanded()
          }}
        >
          Details
        </button>
      </div>

      {expanded ? (
        <div onClick={(event) => event.stopPropagation()}>
          <DetailPanel
            timer={timer}
            onClose={() => setExpanded(false)}
            reducedMotion={reducedMotion}
          />
        </div>
      ) : null}
    </div>
  )
}
