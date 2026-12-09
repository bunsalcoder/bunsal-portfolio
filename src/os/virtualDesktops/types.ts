import type { AppId } from '../types'
import type { VIRTUAL_DESKTOPS_STORE_VERSION } from './constants'

export type DesktopId = string

export type VirtualDesktop = {
  id: DesktopId
  name: string
  /** Stable creation / list order (0-based). */
  order: number
}

export type VirtualDesktopsStoreV1 = {
  version: typeof VIRTUAL_DESKTOPS_STORE_VERSION
  desktops: VirtualDesktop[]
  activeDesktopId: DesktopId
  /** Last known desktop ownership per AppId (open or closed). */
  assignments: Partial<Record<AppId, DesktopId>>
}

export type VirtualDesktopsStore = VirtualDesktopsStoreV1
