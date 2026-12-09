/**
 * Weather widget data lifecycle: location, fetch, cache, 15-minute refresh.
 * Skips polling while the document is hidden; cleans up timers/abort on unmount.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchForecast,
  geocodingResultToLocation,
  geolocationToLocation,
  requestDeviceLocation,
  searchCities,
  WEATHER_REFRESH_MS,
} from '../services/weather'
import {
  readWeatherState,
  writeWeatherCache,
  writeWeatherLocation,
} from '../os/weather/storage'
import type {
  GeocodingResult,
  WeatherError,
  WeatherLocation,
  WeatherSnapshot,
} from '../os/weather/types'

export type WeatherStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'refreshing'
  | 'empty'
  | 'error'

export type UseWeatherResult = {
  status: WeatherStatus
  location: WeatherLocation | null
  snapshot: WeatherSnapshot | null
  error: WeatherError | null
  /** True when showing cached data after a failed refresh. */
  stale: boolean
  searchResults: GeocodingResult[]
  searching: boolean
  searchError: WeatherError | null
  selectCity: (result: GeocodingResult) => Promise<void>
  searchCity: (query: string) => Promise<void>
  clearSearch: () => void
  useDeviceLocation: () => Promise<void>
  refresh: () => Promise<void>
  clearLocation: () => void
}

function initialFromStorage(): {
  location: WeatherLocation | null
  snapshot: WeatherSnapshot | null
  status: WeatherStatus
} {
  const stored = readWeatherState()
  if (!stored.location) {
    return { location: null, snapshot: null, status: 'empty' }
  }
  return {
    location: stored.location,
    snapshot: stored.cache?.snapshot ?? null,
    status: stored.cache?.snapshot ? 'ready' : 'loading',
  }
}

export function useWeather(): UseWeatherResult {
  const [boot] = useState(initialFromStorage)
  const [location, setLocation] = useState<WeatherLocation | null>(
    boot.location,
  )
  const [snapshot, setSnapshot] = useState<WeatherSnapshot | null>(
    boot.snapshot,
  )
  const [status, setStatus] = useState<WeatherStatus>(boot.status)
  const [error, setError] = useState<WeatherError | null>(null)
  const [stale, setStale] = useState(false)
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<WeatherError | null>(null)

  const locationRef = useRef(location)
  const snapshotRef = useRef(snapshot)
  const inFlightRef = useRef<AbortController | null>(null)
  const searchAbortRef = useRef<AbortController | null>(null)
  const requestKeyRef = useRef<string | null>(null)

  useEffect(() => {
    locationRef.current = location
  }, [location])

  useEffect(() => {
    snapshotRef.current = snapshot
  }, [snapshot])

  const loadForecast = useCallback(async (nextLocation: WeatherLocation) => {
    const key = `${nextLocation.latitude},${nextLocation.longitude}`
    if (
      requestKeyRef.current === key &&
      inFlightRef.current &&
      !inFlightRef.current.signal.aborted
    ) {
      return
    }

    inFlightRef.current?.abort()
    const controller = new AbortController()
    inFlightRef.current = controller
    requestKeyRef.current = key

    const hadSnapshot =
      snapshotRef.current?.location.id === nextLocation.id &&
      Boolean(snapshotRef.current)

    setStatus(hadSnapshot ? 'refreshing' : 'loading')
    setError(null)

    const result = await fetchForecast(nextLocation, controller.signal)

    if (controller.signal.aborted) return

    if (!result.ok) {
      if (result.error.message === 'Request cancelled.') return
      setError(result.error)
      if (hadSnapshot) {
        setStale(true)
        setStatus('ready')
      } else {
        setStale(false)
        setStatus('error')
      }
      requestKeyRef.current = null
      return
    }

    setSnapshot(result.snapshot)
    writeWeatherCache({ snapshot: result.snapshot })
    setStale(false)
    setError(null)
    setStatus('ready')
    requestKeyRef.current = null
  }, [])

  const persistLocation = useCallback(
    (next: WeatherLocation | null) => {
      setLocation(next)
      writeWeatherLocation(next)
      if (!next) {
        setSnapshot(null)
        writeWeatherCache(null)
        setStatus('empty')
        setError(null)
        setStale(false)
      }
    },
    [],
  )

  const selectCity = useCallback(
    async (result: GeocodingResult) => {
      const next = geocodingResultToLocation(result)
      persistLocation(next)
      setSearchResults([])
      setSearchError(null)
      await loadForecast(next)
    },
    [loadForecast, persistLocation],
  )

  const searchCity = useCallback(async (query: string) => {
    searchAbortRef.current?.abort()
    const controller = new AbortController()
    searchAbortRef.current = controller

    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setSearchResults([])
      setSearchError(null)
      setSearching(false)
      return
    }

    setSearching(true)
    setSearchError(null)

    const result = await searchCities(trimmed, controller.signal)
    if (controller.signal.aborted) return

    setSearching(false)
    if (!result.ok) {
      setSearchResults([])
      setSearchError(result.error)
      return
    }

    if (result.results.length === 0) {
      setSearchResults([])
      setSearchError({
        code: 'city_not_found',
        message: 'No cities matched that search.',
      })
      return
    }

    setSearchResults(result.results)
    setSearchError(null)
  }, [])

  const clearSearch = useCallback(() => {
    searchAbortRef.current?.abort()
    setSearchResults([])
    setSearchError(null)
    setSearching(false)
  }, [])

  const useDeviceLocation = useCallback(async () => {
    setStatus(snapshotRef.current ? 'refreshing' : 'loading')
    setError(null)

    const position = await requestDeviceLocation()
    if (!position.ok) {
      setError(position.error)
      if (snapshotRef.current) {
        setStale(true)
        setStatus('ready')
      } else if (locationRef.current) {
        setStatus('error')
      } else {
        setStatus('empty')
      }
      return
    }

    const next = geolocationToLocation(
      position.latitude,
      position.longitude,
    )
    persistLocation(next)
    await loadForecast(next)
  }, [loadForecast, persistLocation])

  const refresh = useCallback(async () => {
    const current = locationRef.current
    if (!current) return
    await loadForecast(current)
  }, [loadForecast])

  const clearLocation = useCallback(() => {
    inFlightRef.current?.abort()
    persistLocation(null)
    clearSearch()
  }, [clearSearch, persistLocation])

  // Initial fetch when a stored location has no cache / needs refresh.
  const bootstrappedRef = useRef(false)
  useEffect(() => {
    if (bootstrappedRef.current) return
    bootstrappedRef.current = true
    const current = locationRef.current
    if (!current) return
    const currentSnapshot = snapshotRef.current
    const age = currentSnapshot
      ? Date.now() - Date.parse(currentSnapshot.fetchedAt)
      : Number.POSITIVE_INFINITY
    if (
      !currentSnapshot ||
      !Number.isFinite(age) ||
      age >= WEATHER_REFRESH_MS
    ) {
      void loadForecast(current)
    }
  }, [loadForecast])

  // Periodic refresh while the desktop tab is visible.
  useEffect(() => {
    if (!location) return

    const tick = () => {
      if (document.hidden) return
      const current = locationRef.current
      if (!current) return
      const currentSnapshot = snapshotRef.current
      const age = currentSnapshot
        ? Date.now() - Date.parse(currentSnapshot.fetchedAt)
        : Number.POSITIVE_INFINITY
      if (!Number.isFinite(age) || age >= WEATHER_REFRESH_MS) {
        void loadForecast(current)
      }
    }

    const intervalId = window.setInterval(tick, WEATHER_REFRESH_MS)

    const onVisibility = () => {
      if (!document.hidden) tick()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [location, loadForecast])

  useEffect(() => {
    return () => {
      inFlightRef.current?.abort()
      searchAbortRef.current?.abort()
    }
  }, [])

  return {
    status,
    location,
    snapshot,
    error,
    stale,
    searchResults,
    searching,
    searchError,
    selectCity,
    searchCity,
    clearSearch,
    useDeviceLocation,
    refresh,
    clearLocation,
  }
}
