import { expect, test } from '@playwright/test'
import { detectBrowserName } from '../../src/os/systemMonitor/browser'
import {
  formatBytes,
  formatDownlink,
  formatEffectiveType,
  formatHeapSummary,
  formatOnline,
  formatRtt,
  formatUptime,
} from '../../src/os/systemMonitor/format'
import { readMemory } from '../../src/os/systemMonitor/memory'
import { readNetworkConnection } from '../../src/os/systemMonitor/network'
import {
  createLiveSystemMonitorHost,
  sampleSystemMonitor,
} from '../../src/os/systemMonitor/sample'
import { subscribeSystemMonitor } from '../../src/os/systemMonitor/subscribe'
import type {
  NetworkConnectionLike,
  SystemMonitorHost,
} from '../../src/os/systemMonitor/types'
import {
  DEFAULT_DESKTOP_PREFERENCES,
  type DesktopPreferences,
} from '../../src/os/types'

function baseHost(
  overrides: Partial<SystemMonitorHost> = {},
): SystemMonitorHost {
  return {
    nowMs: () => 65_000,
    online: true,
    visibilityState: 'visible',
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    platform: 'Linux x86_64',
    viewportWidth: 1440,
    viewportHeight: 900,
    devicePixelRatio: 1.5,
    memory: null,
    connection: null,
    ...overrides,
  }
}

test.describe('System Monitor memory API', () => {
  test('reports unsupported when performance.memory is missing', () => {
    expect(readMemory(null)).toEqual({
      available: false,
      reason: 'unsupported',
    })
    expect(readMemory(undefined)).toEqual({
      available: false,
      reason: 'unsupported',
    })
  })

  test('rejects invalid heap readings', () => {
    expect(
      readMemory({
        usedJSHeapSize: Number.NaN,
        totalJSHeapSize: 10_000_000,
      }),
    ).toEqual({ available: false, reason: 'invalid' })

    expect(
      readMemory({
        usedJSHeapSize: -1,
        totalJSHeapSize: 10_000_000,
      }),
    ).toEqual({ available: false, reason: 'invalid' })

    expect(
      readMemory({
        usedJSHeapSize: 1_000,
        totalJSHeapSize: 0,
      }),
    ).toEqual({ available: false, reason: 'invalid' })

    expect(
      readMemory({
        usedJSHeapSize: 'nope',
        totalJSHeapSize: 10_000_000,
      }),
    ).toEqual({ available: false, reason: 'invalid' })
  })

  test('accepts valid heap readings and formats them honestly', () => {
    const memory = readMemory({
      usedJSHeapSize: 52_428_800,
      totalJSHeapSize: 104_857_600,
      jsHeapSizeLimit: 2_147_483_648,
    })
    expect(memory.available).toBe(true)
    if (!memory.available) return
    expect(memory.usedBytes).toBe(52_428_800)
    expect(memory.totalBytes).toBe(104_857_600)
    expect(memory.limitBytes).toBe(2_147_483_648)
    expect(memory.usedRatio).toBeCloseTo(0.5, 5)
    expect(formatHeapSummary(memory)).toBe('50 MB / 100 MB')
    expect(formatBytes(memory.usedBytes)).toBe('50 MB')
  })
})

test.describe('System Monitor network information', () => {
  test('keeps online status when Network Information API is absent', () => {
    const offline = readNetworkConnection(false, null)
    expect(offline).toEqual({
      online: false,
      connectionSupported: false,
      effectiveType: null,
      downlinkMbps: null,
      rttMs: null,
      saveData: null,
    })
    expect(formatOnline(offline.online)).toBe('Offline')
    expect(formatEffectiveType(null)).toBe('Unavailable')
    expect(formatDownlink(null)).toBe('Unavailable')
    expect(formatRtt(null)).toBe('Unavailable')
  })

  test('reads effective type, downlink, and rtt when supported', () => {
    const connection: NetworkConnectionLike = {
      effectiveType: '4g',
      downlink: 8.4,
      rtt: 48,
      saveData: false,
    }
    const reading = readNetworkConnection(true, connection)
    expect(reading.connectionSupported).toBe(true)
    expect(reading.effectiveType).toBe('4g')
    expect(reading.downlinkMbps).toBe(8.4)
    expect(reading.rttMs).toBe(48)
    expect(formatEffectiveType(reading.effectiveType)).toBe('4G')
    expect(formatDownlink(reading.downlinkMbps)).toBe('8.4 Mbps')
    expect(formatRtt(reading.rttMs)).toBe('48 ms')
  })

  test('ignores malformed network fields', () => {
    const reading = readNetworkConnection(true, {
      effectiveType: 'fiber',
      downlink: -2,
      rtt: Number.NaN,
      saveData: 'yes',
    })
    expect(reading.connectionSupported).toBe(false)
    expect(reading.effectiveType).toBeNull()
    expect(reading.downlinkMbps).toBeNull()
    expect(reading.rttMs).toBeNull()
    expect(reading.saveData).toBeNull()
  })
})

test.describe('System Monitor page uptime and environment', () => {
  test('formats page uptime across minute and hour boundaries', () => {
    expect(formatUptime(4_500)).toBe('4s')
    expect(formatUptime(65_000)).toBe('1m 05s')
    expect(formatUptime(3_725_000)).toBe('1h 2m')
    expect(formatUptime(90_000_000)).toBe('1d 1h')
    expect(formatUptime(-10)).toBe('—')
  })

  test('samples uptime, visibility, and browser environment without inventing metrics', () => {
    const snapshot = sampleSystemMonitor(
      baseHost({
        nowMs: () => 125_000,
        visibilityState: 'hidden',
        online: false,
        memory: {
          usedJSHeapSize: 10_485_760,
          totalJSHeapSize: 20_971_520,
        },
        connection: {
          effectiveType: '3g',
          downlink: 1.2,
          rtt: 180,
        },
      }),
    )

    expect(snapshot.pageUptimeMs).toBe(125_000)
    expect(formatUptime(snapshot.pageUptimeMs)).toBe('2m 05s')
    expect(snapshot.visibilityState).toBe('hidden')
    expect(snapshot.online).toBe(false)
    expect(snapshot.memory.available).toBe(true)
    expect(snapshot.network.effectiveType).toBe('3g')
    expect(snapshot.environment.browserName).toBe('Chrome')
    expect(snapshot.environment.platform).toBe('Linux x86_64')
    expect(snapshot.environment.viewportWidth).toBe(1440)
    expect(snapshot.environment.devicePixelRatio).toBe(1.5)
  })

  test('detects common browsers and falls back to Unknown', () => {
    expect(
      detectBrowserName(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      ),
    ).toBe('Safari')
    expect(
      detectBrowserName(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
      ),
    ).toBe('Firefox')
    expect(
      detectBrowserName(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
      ),
    ).toBe('Microsoft Edge')
    expect(detectBrowserName('')).toBe('Unknown')
    expect(detectBrowserName('CustomBot/1.0')).toBe('Unknown')
  })
})

test.describe('System Monitor subscription lifecycle', () => {
  test('handles online/offline and visibility, then cleans up timers and listeners', () => {
    const windowListeners = new Map<string, Set<() => void>>()
    const docListeners = new Map<string, Set<() => void>>()
    const connectionListeners = new Map<string, Set<() => void>>()
    const timers = new Set<number>()
    let nextId = 1
    let hidden = false
    let updates = 0

    const windowRef = {
      addEventListener: (type: string, listener: () => void) => {
        const set = windowListeners.get(type) ?? new Set()
        set.add(listener)
        windowListeners.set(type, set)
      },
      removeEventListener: (type: string, listener: () => void) => {
        windowListeners.get(type)?.delete(listener)
      },
    } as unknown as Window

    const documentRef = {
      get hidden() {
        return hidden
      },
      addEventListener: (type: string, listener: () => void) => {
        const set = docListeners.get(type) ?? new Set()
        set.add(listener)
        docListeners.set(type, set)
      },
      removeEventListener: (type: string, listener: () => void) => {
        docListeners.get(type)?.delete(listener)
      },
    } as unknown as Document

    const connection: NetworkConnectionLike = {
      effectiveType: '4g',
      addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
        const set = connectionListeners.get(type) ?? new Set()
        set.add(listener as () => void)
        connectionListeners.set(type, set)
      },
      removeEventListener: (
        type: string,
        listener: EventListenerOrEventListenerObject,
      ) => {
        connectionListeners.get(type)?.delete(listener as () => void)
      },
    }

    const handle = subscribeSystemMonitor({
      onUpdate: () => {
        updates += 1
      },
      intervalMs: 1000,
      windowRef,
      documentRef,
      connection,
      setIntervalFn: ((fn: () => void) => {
        const id = nextId
        nextId += 1
        timers.add(id)
        void fn
        return id as unknown as number
      }) as typeof setInterval,
      clearIntervalFn: ((id: number) => {
        timers.delete(id)
      }) as typeof clearInterval,
    })

    // Initial visibility-aware tick fires once.
    expect(updates).toBe(1)
    expect(timers.size).toBe(1)
    expect(windowListeners.get('online')?.size).toBe(1)
    expect(windowListeners.get('offline')?.size).toBe(1)
    expect(windowListeners.get('resize')?.size).toBe(1)
    // One from subscribeSystemMonitor + one from the visibility-aware ticker.
    expect(docListeners.get('visibilitychange')?.size).toBe(2)
    expect(connectionListeners.get('change')?.size).toBe(1)

    windowListeners.get('offline')?.forEach((listener) => listener())
    expect(updates).toBe(2)
    windowListeners.get('online')?.forEach((listener) => listener())
    expect(updates).toBe(3)
    connectionListeners.get('change')?.forEach((listener) => listener())
    expect(updates).toBe(4)

    hidden = true
    docListeners.get('visibilitychange')?.forEach((listener) => listener())
    // visibilitychange subscription + ticker pause both fire update/clear.
    expect(updates).toBeGreaterThanOrEqual(5)
    expect(timers.size).toBe(0)

    hidden = false
    docListeners.get('visibilitychange')?.forEach((listener) => listener())
    expect(timers.size).toBe(1)

    handle.stop()
    expect(timers.size).toBe(0)
    expect(windowListeners.get('online')?.size ?? 0).toBe(0)
    expect(windowListeners.get('offline')?.size ?? 0).toBe(0)
    expect(windowListeners.get('resize')?.size ?? 0).toBe(0)
    expect(docListeners.get('visibilitychange')?.size ?? 0).toBe(0)
    expect(connectionListeners.get('change')?.size ?? 0).toBe(0)
  })
})

test.describe('System Monitor preference defaults', () => {
  test('defaults showSystemMonitorWidget to true for persistence seeding', () => {
    expect(DEFAULT_DESKTOP_PREFERENCES.showSystemMonitorWidget).toBe(true)
    const prefs: DesktopPreferences = {
      ...DEFAULT_DESKTOP_PREFERENCES,
      showSystemMonitorWidget: false,
    }
    expect(prefs.showSystemMonitorWidget).toBe(false)
  })
})

test.describe('System Monitor live host safety', () => {
  test('createLiveSystemMonitorHost does not throw without DOM globals mocked', () => {
    // In Playwright's Node worker this may still see jsdom-less globals as undefined.
    expect(() => createLiveSystemMonitorHost(undefined, undefined, undefined)).not.toThrow()
    const host = createLiveSystemMonitorHost(undefined, undefined, undefined)
    const snapshot = sampleSystemMonitor(host)
    expect(snapshot.memory.available).toBe(false)
    expect(snapshot.network.connectionSupported).toBe(false)
    expect(snapshot.environment.browserName).toBe('Unknown')
  })
})
