/** Probe whether the resume PDF is available without downloading the full file. */
export async function probeResumeDocument(
  url: string,
  signal: AbortSignal,
): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-0' },
      signal,
    })
    if (!(response.ok || response.status === 206)) return false
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType && !contentType.includes('pdf')) return false
    await response.body?.cancel().catch(() => undefined)
    return true
  } catch (error) {
    if (signal.aborted) return false
    if (error instanceof DOMException && error.name === 'AbortError') {
      return false
    }
    return false
  }
}
