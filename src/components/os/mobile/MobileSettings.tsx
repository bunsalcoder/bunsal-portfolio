import {
  faChevronLeft,
  faChevronRight,
  faTableCellsLarge,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useEffect, useState, type ReactNode } from 'react'
import { SETTINGS_DETAIL_EVENT } from '../../../os/mobileApps'
import type { SettingsSectionId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import UiIcon from '../icons/UiIcon'

export type MobileSettingsNavItem = {
  id: SettingsSectionId
  label: string
  icon: IconDefinition
}

type MobileSettingsProps = {
  nav: MobileSettingsNavItem[]
  query: string
  onQueryChange: (value: string) => void
  section: SettingsSectionId
  onSelectSection: (id: SettingsSectionId) => void
  content: ReactNode
  onHome: () => void
  onOpenSwitcher: () => void
  /** When true, open the current category detail (Control Center deep link). */
  startInDetail?: boolean
  onDetailHandled?: () => void
}

/**
 * Smartphone-style System Settings: searchable category list + full-width detail.
 * Reuses the same section content and OsSettings persistence as desktop Settings.
 */
export default function MobileSettings({
  nav,
  query,
  onQueryChange,
  section,
  onSelectSection,
  content,
  onHome,
  onOpenSwitcher,
  startInDetail = false,
  onDetailHandled,
}: MobileSettingsProps) {
  const { minimizeApp } = useWindowManager()
  const [showDetail, setShowDetail] = useState(startInDetail)

  useEffect(() => {
    const openDetail = () => setShowDetail(true)
    window.addEventListener(SETTINGS_DETAIL_EVENT, openDetail)
    return () => window.removeEventListener(SETTINGS_DETAIL_EVENT, openDetail)
  }, [])

  useEffect(() => {
    if (!startInDetail) return
    setShowDetail(true)
    onDetailHandled?.()
  }, [onDetailHandled, startInDetail])

  const goHome = () => {
    minimizeApp('appearance')
    onHome()
  }

  if (!showDetail) {
    return (
      <div className="os-mobile-settings">
        <header className="os-mobile-app-header">
          <button
            type="button"
            className="os-mobile-nav-btn"
            aria-label="Home"
            onClick={goHome}
          >
            <UiIcon icon={faChevronLeft} size="sm" />
            <span>Home</span>
          </button>
          <div className="os-mobile-app-header-title">
            <h1>Settings</h1>
          </div>
          <div className="os-mobile-app-header-actions">
            <button
              type="button"
              className="os-mobile-nav-btn os-mobile-nav-btn--icon"
              aria-label="App Switcher"
              onClick={onOpenSwitcher}
            >
              <UiIcon icon={faTableCellsLarge} size="sm" />
            </button>
          </div>
        </header>

        <div className="os-mobile-settings-list scrollbar-thin">
          <label className="os-mobile-settings-search">
            <span className="sr-only">Search settings</span>
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search"
              className="os-mobile-settings-search-input"
            />
          </label>

          <nav
            className="os-mobile-settings-group"
            aria-label="Settings categories"
          >
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`os-mobile-settings-row${
                  section === item.id ? ' os-mobile-settings-row--current' : ''
                }`}
                onClick={() => {
                  onSelectSection(item.id)
                  setShowDetail(true)
                }}
              >
                <span className="os-mobile-settings-row-icon" aria-hidden>
                  <FontAwesomeIcon icon={item.icon} />
                </span>
                <span className="os-mobile-settings-row-label">{item.label}</span>
                <span className="os-mobile-settings-row-chevron" aria-hidden>
                  <UiIcon icon={faChevronRight} size="xs" />
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    )
  }

  const active = nav.find((item) => item.id === section)

  return (
    <div className="os-mobile-settings">
      <header className="os-mobile-app-header">
        <button
          type="button"
          className="os-mobile-nav-btn"
          aria-label="Back to settings"
          onClick={() => setShowDetail(false)}
        >
          <UiIcon icon={faChevronLeft} size="sm" />
          <span>Settings</span>
        </button>
        <div className="os-mobile-app-header-title">
          <h1>{active?.label ?? 'Settings'}</h1>
        </div>
        <div className="os-mobile-app-header-actions">
          <button
            type="button"
            className="os-mobile-nav-btn"
            aria-label="Home"
            onClick={goHome}
          >
            Home
          </button>
        </div>
      </header>
      <div className="os-mobile-settings-detail scrollbar-thin">{content}</div>
    </div>
  )
}
