/**
 * Best-effort browser / platform labels from public UA strings only.
 * Avoids fingerprinting beyond what the widget already needs to display.
 */

import type { BrowserEnvironment } from './types'

/**
 * Detect a common browser product name from a user-agent string.
 * Returns "Unknown" when the match is unreliable.
 */
export function detectBrowserName(userAgent: string): string {
  const ua = userAgent.trim()
  if (!ua) return 'Unknown'

  // Order matters: Edge/Opera/Samsung include Chrome tokens; Chrome includes Safari.
  if (/Edg(?:e|A|iOS)?\//i.test(ua)) return 'Microsoft Edge'
  if (/OPR\/|Opera\//i.test(ua)) return 'Opera'
  if (/SamsungBrowser\//i.test(ua)) return 'Samsung Internet'
  if (/Firefox\//i.test(ua) || /FxiOS\//i.test(ua)) return 'Firefox'
  if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) return 'Chrome'
  if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return 'Safari'
  return 'Unknown'
}

export function readPlatform(
  platform: string | null | undefined,
  userAgentDataPlatform?: string | null,
): string | null {
  const fromUaData =
    typeof userAgentDataPlatform === 'string'
      ? userAgentDataPlatform.trim()
      : ''
  if (fromUaData) return fromUaData
  if (typeof platform === 'string' && platform.trim()) return platform.trim()
  return null
}

export function buildBrowserEnvironment(input: {
  userAgent: string
  platform: string | null
  viewportWidth: number
  viewportHeight: number
  devicePixelRatio: number
}): BrowserEnvironment {
  const width = Number.isFinite(input.viewportWidth)
    ? Math.max(0, Math.round(input.viewportWidth))
    : 0
  const height = Number.isFinite(input.viewportHeight)
    ? Math.max(0, Math.round(input.viewportHeight))
    : 0
  const dpr = Number.isFinite(input.devicePixelRatio)
    ? Math.max(0, input.devicePixelRatio)
    : 1

  return {
    browserName: detectBrowserName(input.userAgent),
    platform: readPlatform(input.platform),
    viewportWidth: width,
    viewportHeight: height,
    devicePixelRatio: dpr,
  }
}

export function readLiveBrowserEnvironment(
  win: Window | null | undefined = typeof window !== 'undefined' ? window : null,
  nav: Navigator | null | undefined = typeof navigator !== 'undefined'
    ? navigator
    : null,
): BrowserEnvironment {
  const userAgent = nav?.userAgent ?? ''
  const uaData = nav
    ? (nav as Navigator & { userAgentData?: { platform?: string } }).userAgentData
    : undefined
  return buildBrowserEnvironment({
    userAgent,
    platform: readPlatform(nav?.platform, uaData?.platform),
    viewportWidth: win?.innerWidth ?? 0,
    viewportHeight: win?.innerHeight ?? 0,
    devicePixelRatio: win?.devicePixelRatio ?? 1,
  })
}
