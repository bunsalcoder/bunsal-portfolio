import { MISSION_CONTROL_OPEN_EVENT } from '../missionControl'
import type { ThemeChangeSource } from '../../hooks/useTheme'
import type { AppId, SettingsSectionId, ThemePreference } from '../types'
import type { SearchActionId, SearchItem, SearchTarget } from './types'

export type SpotlightExecuteDeps = {
  openApp: (id: AppId, options?: { projectId?: string }) => void
  setSettingsSection: (section: SettingsSectionId) => void
  setThemePreference: (pref: ThemePreference, origin?: ThemeChangeSource) => void
  toggleShowDesktop: () => void
  openWidgetCenter: () => void
  openNotificationCenter: () => void
  openControlCenter: () => void
}

function executeAction(
  actionId: SearchActionId,
  deps: SpotlightExecuteDeps,
): void {
  switch (actionId) {
    case 'theme-dark':
      deps.setThemePreference('dark')
      return
    case 'theme-light':
      deps.setThemePreference('light')
      return
    case 'open-widget-center':
      deps.openWidgetCenter()
      return
    case 'open-notification-center':
      deps.openNotificationCenter()
      return
    case 'open-control-center':
      deps.openControlCenter()
      return
    case 'open-settings':
      deps.setSettingsSection('appearance')
      deps.openApp('appearance')
      return
    case 'show-desktop':
      deps.toggleShowDesktop()
      return
    case 'open-mission-control':
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(MISSION_CONTROL_OPEN_EVENT))
      }
      return
    case 'open-widget:weather':
    case 'open-widget:worldClock':
    case 'open-widget:calendar':
    case 'open-widget:systemMonitor':
    case 'open-widget:focusTimer':
      deps.openWidgetCenter()
      return
    default: {
      const _exhaustive: never = actionId
      void _exhaustive
    }
  }
}

/** Run the existing OS API for a catalog target. */
export function executeSearchTarget(
  target: SearchTarget,
  deps: SpotlightExecuteDeps,
): void {
  switch (target.kind) {
    case 'app':
      deps.openApp(target.appId)
      return
    case 'project':
      deps.openApp('projects', { projectId: target.projectId })
      return
    case 'navigation':
      deps.openApp(target.appId)
      return
    case 'action':
      executeAction(target.actionId, deps)
      return
    default: {
      const _exhaustive: never = target
      void _exhaustive
    }
  }
}

export function executeSearchItem(
  item: SearchItem,
  deps: SpotlightExecuteDeps,
): void {
  executeSearchTarget(item.target, deps)
}
