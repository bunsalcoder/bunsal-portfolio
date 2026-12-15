import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { ICON_UI, type IconUiSize } from '../../../os/designTokens'

type UiIconProps = {
  icon: IconDefinition
  /** Token size — maps to --icon-ui-* CSS vars. */
  size?: IconUiSize
  className?: string
  /** When true, marks the icon decorative for AT. */
  decorative?: boolean
  title?: string
}

/**
 * SF Symbols–inspired interface icon wrapper.
 * Use for menubar, buttons, lists, and chrome — not for application identity.
 */
export default function UiIcon({
  icon,
  size = 'sm',
  className = '',
  decorative = true,
  title,
}: UiIconProps) {
  const px = ICON_UI[size]
  return (
    <FontAwesomeIcon
      icon={icon}
      title={title}
      aria-hidden={decorative && !title ? true : undefined}
      className={`ui-icon ui-icon--${size} ${className}`.trim()}
      style={{ width: px, height: px, fontSize: px }}
    />
  )
}
