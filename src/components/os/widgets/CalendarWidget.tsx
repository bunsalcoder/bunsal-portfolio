import {
  faChevronLeft,
  faChevronRight,
  faPlus,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useCalendar } from '../../../hooks/useCalendar'
import {
  formatDateKeyLabel,
  formatTimeKeyLabel,
  monthLabel,
} from '../../../os/calendar/date'
import { validationErrorMessage } from '../../../os/calendar/events'
import type {
  CalendarEvent,
  CalendarEventDraft,
  CalendarValidationError,
} from '../../../os/calendar/types'

type EditorMode =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; event: CalendarEvent }

function emptyDraft(date: string): CalendarEventDraft {
  return {
    title: '',
    date,
    startTime: '',
    endTime: '',
    description: '',
  }
}

function draftFromEvent(event: CalendarEvent): CalendarEventDraft {
  return {
    title: event.title,
    date: event.date,
    startTime: event.startTime ?? '',
    endTime: event.endTime ?? '',
    description: event.description ?? '',
  }
}

function EventEditorForm({
  draft,
  submitLabel,
  error,
  onChange,
  onSubmit,
  onCancel,
}: {
  draft: CalendarEventDraft
  submitLabel: string
  error: CalendarValidationError | null
  onChange: (next: CalendarEventDraft) => void
  onSubmit: () => void
  onCancel: () => void
}) {
  const titleId = useId()
  const dateId = useId()
  const startId = useId()
  const endId = useId()
  const descId = useId()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="calendar-event-form" onSubmit={handleSubmit}>
      <div className="calendar-event-form-field">
        <label className="type-badge text-text-soft" htmlFor={titleId}>
          Title
        </label>
        <input
          id={titleId}
          type="text"
          value={draft.title}
          onChange={(event) =>
            onChange({ ...draft, title: event.target.value })
          }
          placeholder="Event title"
          autoComplete="off"
          className="weather-search-input"
          required
        />
      </div>
      <div className="calendar-event-form-field">
        <label className="type-badge text-text-soft" htmlFor={dateId}>
          Date
        </label>
        <input
          id={dateId}
          type="date"
          value={draft.date}
          onChange={(event) =>
            onChange({ ...draft, date: event.target.value })
          }
          className="weather-search-input"
          required
        />
      </div>
      <div className="calendar-event-form-row">
        <div className="calendar-event-form-field">
          <label className="type-badge text-text-soft" htmlFor={startId}>
            Start time
          </label>
          <input
            id={startId}
            type="time"
            value={draft.startTime ?? ''}
            onChange={(event) =>
              onChange({ ...draft, startTime: event.target.value })
            }
            className="weather-search-input"
          />
        </div>
        <div className="calendar-event-form-field">
          <label className="type-badge text-text-soft" htmlFor={endId}>
            End time
          </label>
          <input
            id={endId}
            type="time"
            value={draft.endTime ?? ''}
            onChange={(event) =>
              onChange({ ...draft, endTime: event.target.value })
            }
            className="weather-search-input"
          />
        </div>
      </div>
      <div className="calendar-event-form-field">
        <label className="type-badge text-text-soft" htmlFor={descId}>
          Notes
        </label>
        <textarea
          id={descId}
          value={draft.description ?? ''}
          onChange={(event) =>
            onChange({ ...draft, description: event.target.value })
          }
          placeholder="Optional"
          rows={2}
          className="weather-search-input calendar-event-textarea"
        />
      </div>
      {error ? (
        <p className="type-badge text-[var(--error)]">
          {validationErrorMessage(error)}
        </p>
      ) : null}
      <div className="calendar-event-form-actions">
        <button type="button" className="weather-chip-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="weather-chip-btn calendar-primary-btn">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

function MonthGrid({
  grid,
  weekdays,
  eventDates,
  selectedDate,
  onSelect,
  compact,
}: {
  grid: ReturnType<typeof useCalendar>['grid']
  weekdays: readonly string[]
  eventDates: ReadonlySet<string>
  selectedDate: string
  onSelect: (dateKey: string) => void
  compact?: boolean
}) {
  return (
    <div
      className={`calendar-grid ${compact ? 'calendar-grid--compact' : ''}`}
      role="grid"
      aria-label="Month calendar"
    >
      <div className="calendar-weekdays" role="row">
        {weekdays.map((label) => (
          <span key={label} className="calendar-weekday" role="columnheader">
            {label}
          </span>
        ))}
      </div>
      <div className="calendar-days" role="rowgroup">
        {grid.map((cell) => {
          const selected = cell.dateKey === selectedDate
          const hasEvents = eventDates.has(cell.dateKey)
          return (
            <button
              key={cell.dateKey}
              type="button"
              role="gridcell"
              aria-selected={selected}
              aria-current={cell.isToday ? 'date' : undefined}
              aria-label={`${formatDateKeyLabel(cell.dateKey)}${
                hasEvents ? ', has events' : ''
              }`}
              className={[
                'calendar-day',
                cell.inMonth ? '' : 'calendar-day--muted',
                cell.isToday ? 'calendar-day--today' : '',
                selected ? 'calendar-day--selected' : '',
                hasEvents ? 'calendar-day--events' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(cell.dateKey)
              }}
            >
              <span className="calendar-day-num">{cell.day}</span>
              {hasEvents ? (
                <span className="calendar-day-dot" aria-hidden />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function CalendarWidget() {
  const calendar = useCalendar()
  const [expanded, setExpanded] = useState(false)
  const [editor, setEditor] = useState<EditorMode>({ kind: 'closed' })
  const [draft, setDraft] = useState<CalendarEventDraft>(() =>
    emptyDraft(calendar.selectedDate),
  )
  const [formError, setFormError] = useState<CalendarValidationError | null>(
    null,
  )
  const [reminderFeedback, setReminderFeedback] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!expanded && editor.kind === 'closed') return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      setExpanded(false)
      setEditor({ kind: 'closed' })
      setFormError(null)
      setReminderFeedback(null)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editor.kind !== 'closed') {
          setEditor({ kind: 'closed' })
          setFormError(null)
          return
        }
        setExpanded(false)
        setReminderFeedback(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded, editor.kind])

  const openExpanded = () => {
    setEditor({ kind: 'closed' })
    setExpanded(true)
  }

  const onWidgetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openExpanded()
    }
  }

  const openCreate = () => {
    setDraft(emptyDraft(calendar.selectedDate))
    setFormError(null)
    setEditor({ kind: 'create' })
    setExpanded(true)
  }

  const openEdit = (event: CalendarEvent) => {
    setDraft(draftFromEvent(event))
    setFormError(null)
    setEditor({ kind: 'edit', event })
    setExpanded(true)
  }

  const submitEditor = () => {
    const payload: CalendarEventDraft = {
      title: draft.title,
      date: draft.date,
      startTime: draft.startTime || undefined,
      endTime: draft.endTime || undefined,
      description: draft.description || undefined,
    }
    const result =
      editor.kind === 'edit'
        ? calendar.editEvent(editor.event.id, payload)
        : calendar.addEvent(payload)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setEditor({ kind: 'closed' })
    setFormError(null)
  }

  const monthTitle = monthLabel(calendar.month.year, calendar.month.month)
  const eventCount = calendar.events.length
  const selectedCount = calendar.selectedEvents.length

  return (
    <div
      ref={rootRef}
      className="glass-widget os-widget os-widget--calendar overflow-hidden rounded-[var(--radius-lg)] text-text"
    >
      <div
        className="calendar-body p-3.5"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label="Calendar summary. Activate for full month and events."
        onClick={openExpanded}
        onKeyDown={onWidgetKeyDown}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
              Calendar
            </p>
            <p className="type-nav mt-1.5 font-semibold text-text-primary">
              {monthTitle}
            </p>
            <p className="type-description mt-1 text-text-secondary">
              {eventCount === 0
                ? 'No personal events yet'
                : `${eventCount} ${eventCount === 1 ? 'event' : 'events'} saved`}
            </p>
          </div>
          <div className="calendar-nav-inline">
            <button
              type="button"
              className="weather-icon-btn"
              aria-label="Previous month"
              onClick={(event) => {
                event.stopPropagation()
                calendar.goToPrevMonth()
              }}
            >
              <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
            </button>
            <button
              type="button"
              className="weather-icon-btn"
              aria-label="Next month"
              onClick={(event) => {
                event.stopPropagation()
                calendar.goToNextMonth()
              }}
            >
              <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
            </button>
          </div>
        </div>

        <div
          className="mt-3 border-t border-[var(--divider)] pt-2.5"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <MonthGrid
            grid={calendar.grid}
            weekdays={calendar.weekdays}
            eventDates={calendar.eventDates}
            selectedDate={calendar.selectedDate}
            onSelect={(dateKey) => {
              calendar.selectDate(dateKey)
              openExpanded()
            }}
            compact
          />
        </div>
      </div>

      <div className="weather-widget-actions flex items-center gap-1 border-t border-[var(--divider)] px-2 py-1.5">
        <button
          type="button"
          className="weather-chip-btn"
          onClick={(event) => {
            event.stopPropagation()
            openCreate()
          }}
        >
          <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
          Event
        </button>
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
        <div
          className="weather-detail calendar-detail"
          role="dialog"
          aria-label="Calendar details"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="weather-detail-header">
            <div className="min-w-0">
              <p className="type-window font-semibold text-text-primary">
                {monthTitle}
              </p>
              <p className="type-label mt-0.5 text-text-soft">
                Local timezone · personal events stay on this device
              </p>
            </div>
            <button
              type="button"
              aria-label="Close calendar details"
              className="weather-icon-btn"
              onClick={() => {
                setExpanded(false)
                setEditor({ kind: 'closed' })
                setFormError(null)
              }}
            >
              <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
            </button>
          </header>

          <div className="weather-detail-body scrollbar-thin">
            <div className="calendar-detail-toolbar">
              <button
                type="button"
                className="weather-icon-btn"
                aria-label="Previous month"
                onClick={calendar.goToPrevMonth}
              >
                <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
              </button>
              <button
                type="button"
                className="weather-chip-btn"
                onClick={calendar.goToToday}
              >
                Today
              </button>
              <button
                type="button"
                className="weather-icon-btn"
                aria-label="Next month"
                onClick={calendar.goToNextMonth}
              >
                <FontAwesomeIcon
                  icon={faChevronRight}
                  className="text-[10px]"
                />
              </button>
              <button
                type="button"
                className="weather-chip-btn ml-auto"
                onClick={openCreate}
              >
                <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                Add
              </button>
            </div>

            <MonthGrid
              grid={calendar.grid}
              weekdays={calendar.weekdays}
              eventDates={calendar.eventDates}
              selectedDate={calendar.selectedDate}
              onSelect={calendar.selectDate}
            />

            <section className="weather-detail-section">
              <h3 className="weather-detail-heading">
                {formatDateKeyLabel(calendar.selectedDate)}
              </h3>
              {selectedCount === 0 ? (
                <p className="type-description text-text-secondary">
                  No events on this day.
                </p>
              ) : (
                <ul className="calendar-event-list">
                  {calendar.selectedEvents.map((event) => (
                    <li key={event.id} className="calendar-event-item">
                      <div className="min-w-0 flex-1">
                        <p className="type-nav font-semibold text-text-primary">
                          {event.title}
                        </p>
                        <p className="type-badge mt-0.5 text-text-soft">
                          {event.startTime
                            ? formatTimeKeyLabel(event.startTime)
                            : 'All day'}
                          {event.endTime
                            ? ` – ${formatTimeKeyLabel(event.endTime)}`
                            : null}
                        </p>
                        {event.description ? (
                          <p className="type-badge mt-0.5 text-text-muted">
                            {event.description}
                          </p>
                        ) : null}
                      </div>
                      <div className="calendar-event-item-actions">
                        <button
                          type="button"
                          className="weather-chip-btn"
                          onClick={() => openEdit(event)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="weather-icon-btn"
                          aria-label={`Delete ${event.title}`}
                          onClick={() => calendar.removeEvent(event.id)}
                        >
                          <FontAwesomeIcon
                            icon={faTrashCan}
                            className="text-[10px]"
                          />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {editor.kind !== 'closed' ? (
              <section className="weather-detail-section">
                <h3 className="weather-detail-heading">
                  {editor.kind === 'edit' ? 'Edit event' : 'New event'}
                </h3>
                <EventEditorForm
                  draft={draft}
                  submitLabel={editor.kind === 'edit' ? 'Save' : 'Add event'}
                  error={formError}
                  onChange={setDraft}
                  onSubmit={submitEditor}
                  onCancel={() => {
                    setEditor({ kind: 'closed' })
                    setFormError(null)
                  }}
                />
              </section>
            ) : null}

            <section className="weather-detail-section">
              <h3 className="weather-detail-heading">Reminders</h3>
              <p className="type-description text-text-secondary">
                Optional in-session browser alerts for timed events while this
                tab stays open. Permission is never requested automatically.
              </p>
              {calendar.remindersEnabled &&
              calendar.notificationPermission === 'granted' ? (
                <button
                  type="button"
                  className="weather-chip-btn mt-2"
                  onClick={() => {
                    calendar.disableReminders()
                    setReminderFeedback('Reminders turned off for this device.')
                  }}
                >
                  Disable reminders
                </button>
              ) : (
                <button
                  type="button"
                  className="weather-chip-btn mt-2"
                  onClick={() => {
                    void calendar.enableReminders().then((permission) => {
                      if (permission === 'granted') {
                        setReminderFeedback(
                          'Reminders enabled while this tab is open.',
                        )
                      } else if (permission === 'denied') {
                        setReminderFeedback(
                          'Notification permission was denied.',
                        )
                      } else if (permission === 'unsupported') {
                        setReminderFeedback(
                          'Notifications are not available in this browser.',
                        )
                      } else {
                        setReminderFeedback(
                          'Permission was not granted yet.',
                        )
                      }
                    })
                  }}
                >
                  Enable reminders
                </button>
              )}
              {reminderFeedback ? (
                <p className="type-badge mt-2 text-text-muted">
                  {reminderFeedback}
                </p>
              ) : null}
            </section>
          </div>
        </div>
      ) : null}
    </div>
  )
}
