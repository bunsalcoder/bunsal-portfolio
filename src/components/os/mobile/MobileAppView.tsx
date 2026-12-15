import {
  faChevronLeft,
  faTableCellsLarge,
} from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, motion } from 'motion/react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP, MOTION } from '../../../os/designTokens'
import { mobileAppTitle } from '../../../os/mobileApps'
import type { AppId } from '../../../os/types'
import MacDockIcon from '../icons/MacDockIcon'
import UiIcon from '../icons/UiIcon'

type MobileAppViewProps = {
  appId: AppId
  onBack: () => void
  onHome: () => void
  onOpenSwitcher: () => void
  /** When true, hide chrome (Settings owns its own header). */
  hideChrome?: boolean
}

/** Native-inspired navigation chrome for the foreground mobile app. */
export default function MobileAppView({
  appId,
  onBack,
  onHome,
  onOpenSwitcher,
  hideChrome = false,
}: MobileAppViewProps) {
  const reduced = useOsReducedMotion()
  const meta = APP_BY_ID[appId]

  if (hideChrome) return null

  return (
    <AnimatePresence>
      <motion.header
        key={`chrome-${appId}`}
        className="os-mobile-app-header os-mobile-app-header--shell"
        initial={reduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: MOTION.fast / 1000, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <button
          type="button"
          className="os-mobile-nav-btn"
          aria-label="Back"
          onClick={onBack}
        >
          <UiIcon icon={faChevronLeft} size="sm" />
          <span>Back</span>
        </button>
        <div className="os-mobile-app-header-title">
          <MacDockIcon kind={meta.macIcon} size={ICON_APP.inline} />
          <h1>{mobileAppTitle(appId)}</h1>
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
          <button
            type="button"
            className="os-mobile-nav-btn"
            aria-label="Home"
            onClick={onHome}
          >
            Home
          </button>
        </div>
      </motion.header>
    </AnimatePresence>
  )
}
