/**
 * Central keyboard shortcut helpers for BUNSAL OS.
 * Platform-aware modifiers; skips editable fields and modal owners.
 *
 * `OS_SHORTCUTS` is the documentation source of truth for supported chords.
 * System Settings → Keyboard and README consume this registry directly —
 * do not maintain a parallel shortcut list elsewhere.
 */

export type ShortcutId =
  | 'switchApps'
  | 'escape'
  | 'closeWindow'
  | 'minimizeWindow'
  | 'restoreMinimized'
  | 'toggleMaximize'
  | 'showDesktop'
  | 'openSettings'

export type ShortcutDef = {
  id: ShortcutId
  /** Human-readable chord for documentation / settings. */
  label: string
  /** What the chord does when the page receives it. */
  action: string
  /**
   * When / where the chord applies. Desktop shortcuts require viewport ≥1024px
   * unless noted otherwise in the hook.
   */
  context: string
  /** When false, shortcut is registered but intentionally inactive (browser conflict). */
  enabled: boolean
  /**
   * Host OS / browser / extension conflict notes and practical alternatives.
   * Browser apps cannot reliably override native OS or reserved browser chords.
   */
  note?: string
}

/** Registry of desktop shortcuts (single source of truth). */
export const OS_SHORTCUTS: readonly ShortcutDef[] = [
  {
    id: 'switchApps',
    label: 'Alt + Tab / Shift + Alt + Tab / Ctrl + Alt + Tab',
    action:
      'Open or cycle the App Switcher among open apps (including minimized). Release Alt to confirm the selection, or click an item. Enter / Space also confirm while the switcher is open; arrow keys move the selection.',
    context:
      'Desktop viewport (≥1024px). Requires at least one open app. Works even when focus is inside an editable field. Plain Ctrl+Tab / Cmd+Tab are left to the browser.',
    enabled: true,
    note:
      'Host OS often intercepts Alt+Tab (and sometimes Ctrl+Alt+Tab) before the page receives the event — a browser app cannot override that. When keys reach the page, Alt+Tab / Shift+Alt+Tab cycle forward/back; Ctrl+Alt+Tab is the in-app fallback chord. If the window blurs mid-hold (typical OS takeover), the in-app switcher cancels without activating. Alternatives: bottom Dock, desktop side-nav icons, or click a window titlebar.',
  },
  {
    id: 'escape',
    label: 'Escape',
    action:
      'Dismiss the App Switcher, desktop context menu, or menubar popover panels. Does not close application windows.',
    context:
      'Desktop shell overlays and the App Switcher. Window-management chords elsewhere skip editable fields; Escape for the switcher is also handled by the switcher overlay itself.',
    enabled: true,
    note:
      'Rarely intercepted. Prefer traffic-light close / Dock for closing or switching apps.',
  },
  {
    id: 'closeWindow',
    label: 'Ctrl/Cmd + W',
    action: 'Close the frontmost visible application window.',
    context:
      'Desktop viewport (≥1024px). Requires a frontmost app. Ignored while typing in inputs/textareas/contenteditable, while a shell overlay is open, or while the App Switcher is open.',
    enabled: true,
    note:
      'Browsers often reserve Ctrl/Cmd+W to close the browser tab; preventDefault is attempted but may not win. Extensions can also bind this chord. Alternatives: window traffic-light close button, or Dock (re-open later).',
  },
  {
    id: 'minimizeWindow',
    label: 'Ctrl/Cmd + M',
    action: 'Minimize the frontmost visible application window.',
    context:
      'Desktop viewport (≥1024px). Requires a frontmost app. Ignored in editable fields, while overlays are open, or while the App Switcher is open.',
    enabled: true,
    note:
      'On macOS, Cmd+M commonly minimizes the browser window itself before the page sees it. Alternatives: window traffic-light minimize, or click the frontmost app’s Dock icon (toggles minimize).',
  },
  {
    id: 'restoreMinimized',
    label: 'Ctrl/Cmd + Shift + M',
    action: 'Restore previously minimized application windows.',
    context:
      'Desktop viewport (≥1024px). Ignored in editable fields, while overlays are open, or while the App Switcher is open.',
    enabled: true,
    note:
      'Less commonly reserved than Ctrl/Cmd+M, but still subject to browser/extension bindings and focus. Alternatives: click minimized apps in the Dock or App Switcher (when available).',
  },
  {
    id: 'toggleMaximize',
    label: 'Ctrl/Cmd + Shift + F',
    action: 'Toggle maximize / restore for the frontmost visible application window.',
    context:
      'Desktop viewport (≥1024px). Requires a frontmost app. Ignored in editable fields, while overlays are open, or while the App Switcher is open.',
    enabled: true,
    note:
      'May conflict with browser or extension “find” / fullscreen-style commands depending on product and OS. Alternative: window traffic-light maximize / green button.',
  },
  {
    id: 'showDesktop',
    label: 'Ctrl/Cmd + Alt + D',
    action: 'Toggle Show Desktop (hide or restore open windows).',
    context:
      'Desktop viewport (≥1024px). Ignored in editable fields, while overlays are open, or while the App Switcher is open.',
    enabled: true,
    note:
      'Some OS / browser / extension chords may still intercept variants of Alt+D or Ctrl+Alt+D. Alternatives: Dock → Show Desktop; empty-desktop context menu → Show Desktop / Restore Windows.',
  },
  {
    id: 'openSettings',
    label: 'Ctrl/Cmd + ,',
    action: 'Open System Settings (Appearance section).',
    context:
      'Desktop viewport (≥1024px). Ignored in editable fields, while overlays are open, or while the App Switcher is open.',
    enabled: true,
    note:
      'Often reserved by the browser for its own Settings / Preferences page; preventDefault is attempted but may not win. Alternatives: Dock → System Settings, desktop side-nav Settings icon, or empty-desktop context menu → System Settings.',
  },
] as const

export function isApplePlatform() {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
}

/** Primary accelerator: Meta on Apple, Ctrl elsewhere. */
export function hasPrimaryModifier(event: KeyboardEvent) {
  return isApplePlatform() ? event.metaKey : event.ctrlKey
}

export function isEditableKeyboardTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target.closest('[contenteditable="true"]')) return true

  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    if (target instanceof HTMLInputElement) {
      const type = (target.type || 'text').toLowerCase()
      if (
        type === 'button' ||
        type === 'checkbox' ||
        type === 'radio' ||
        type === 'submit' ||
        type === 'reset' ||
        type === 'file' ||
        type === 'range' ||
        type === 'color'
      ) {
        return false
      }
    }
    return true
  }

  return Boolean(target.closest('input, textarea, select, [role="textbox"]'))
}

/** True when a shell overlay (menubar panel, dialog) should own Escape / keys. */
export function isOverlayKeyboardOwner(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest(
      '[data-os-overlay="true"], [role="dialog"][data-os-overlay], .surface-popover, .surface-menu',
    ),
  )
}

export function isDesktopShortcutViewport(
  width = typeof window !== 'undefined' ? window.innerWidth : 1280,
) {
  return width >= 1024
}
