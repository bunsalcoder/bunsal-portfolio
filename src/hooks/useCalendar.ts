/**
 * Calendar widget state: month navigation, selection, event CRUD, reminders.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildMonthGrid,
  monthFromDateKey,
  shiftMonth,
  todayKey,
  weekdayLabels,
} from '../os/calendar/date'
import {
  deleteCalendarEvent,
  eventsForDate,
  datesWithEvents,
  upsertCalendarEvent,
} from '../os/calendar/events'
import {
  eventsDueSoon,
  getNotificationPermission,
  requestNotificationPermission,
  showEventReminder,
} from '../os/calendar/reminders'
import {
  readCalendarStore,
  writeCalendarStore,
} from '../os/calendar/storage'
import type {
  CalendarEvent,
  CalendarEventDraft,
  CalendarEventInput,
  CalendarMonth,
  CalendarValidationError,
} from '../os/calendar/types'
import { useNow } from './useNow'

export function useCalendar() {
  const [store, setStore] = useState(() => readCalendarStore())
  const [month, setMonth] = useState<CalendarMonth>(() => {
    const today = todayKey()
    const parts = monthFromDateKey(today)
    return parts ?? { year: new Date().getFullYear(), month: new Date().getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState<string>(() => todayKey())
  const notifiedRef = useRef<Set<string>>(new Set())
  // Coarse clock for reminder checks (not every second).
  const now = useNow(30_000)

  const persist = useCallback(
    (next: typeof store) => {
      setStore(next)
      writeCalendarStore(next)
    },
    [],
  )

  const today = useMemo(() => todayKey(now), [now])

  const grid = useMemo(
    () => buildMonthGrid(month.year, month.month, today),
    [month.year, month.month, today],
  )

  const eventDates = useMemo(
    () => datesWithEvents(store.events),
    [store.events],
  )

  const selectedEvents = useMemo(
    () => eventsForDate(store.events, selectedDate),
    [store.events, selectedDate],
  )

  const goToPrevMonth = useCallback(() => {
    setMonth((current) => shiftMonth(current.year, current.month, -1))
  }, [])

  const goToNextMonth = useCallback(() => {
    setMonth((current) => shiftMonth(current.year, current.month, 1))
  }, [])

  const goToToday = useCallback(() => {
    const key = todayKey()
    const parts = monthFromDateKey(key)
    if (parts) setMonth(parts)
    setSelectedDate(key)
  }, [])

  const selectDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey)
    const parts = monthFromDateKey(dateKey)
    if (parts) setMonth(parts)
  }, [])

  const saveEvent = useCallback(
    (
      input: CalendarEventInput,
    ):
      | { ok: true; event: CalendarEvent }
      | { ok: false; error: CalendarValidationError } => {
      const result = upsertCalendarEvent(store.events, input)
      if (!result.ok) return result
      persist({ ...store, events: result.events })
      setSelectedDate(result.event.date)
      const parts = monthFromDateKey(result.event.date)
      if (parts) setMonth(parts)
      return { ok: true, event: result.event }
    },
    [persist, store],
  )

  const addEvent = useCallback(
    (draft: CalendarEventDraft) => saveEvent(draft),
    [saveEvent],
  )

  const editEvent = useCallback(
    (id: string, draft: CalendarEventDraft) => saveEvent({ ...draft, id }),
    [saveEvent],
  )

  const removeEvent = useCallback(
    (id: string) => {
      persist({
        ...store,
        events: deleteCalendarEvent(store.events, id),
      })
    },
    [persist, store],
  )

  const enableReminders = useCallback(async () => {
    const permission = await requestNotificationPermission()
    const enabled = permission === 'granted'
    persist({ ...store, remindersEnabled: enabled })
    return permission
  }, [persist, store])

  const disableReminders = useCallback(() => {
    persist({ ...store, remindersEnabled: false })
  }, [persist, store])

  useEffect(() => {
    if (!store.remindersEnabled) return
    if (getNotificationPermission() !== 'granted') return

    const due = eventsDueSoon(store.events, now, 60_000)
    for (const event of due) {
      if (notifiedRef.current.has(event.id)) continue
      if (showEventReminder(event)) {
        notifiedRef.current.add(event.id)
      }
    }
  }, [now, store.events, store.remindersEnabled])

  return {
    events: store.events,
    remindersEnabled: store.remindersEnabled,
    month,
    selectedDate,
    today,
    grid,
    weekdays: weekdayLabels(0),
    eventDates,
    selectedEvents,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
    selectDate,
    addEvent,
    editEvent,
    removeEvent,
    enableReminders,
    disableReminders,
    notificationPermission: getNotificationPermission(),
  }
}
