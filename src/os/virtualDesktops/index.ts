export {
  DEFAULT_DESKTOP_NAME,
  MAX_VIRTUAL_DESKTOPS,
  VIRTUAL_DESKTOPS_STORAGE_KEY,
  VIRTUAL_DESKTOPS_STORE_VERSION,
} from './constants'
export {
  adjacentDesktopId,
  canCreateDesktop,
  canRemoveDesktop,
  createDefaultDesktop,
  createDesktopId,
  createDesktopInStore,
  createEmptyVirtualDesktopsStore,
  desktopIndexAfterDelta,
  findDesktop,
  neighboringDesktopId,
  nextDesktopName,
  reindexDesktops,
  removeDesktopInStore,
  renameDesktopInStore,
  resolveAssignment,
  sanitizeDesktopName,
  sortDesktops,
  switchDesktopInStore,
  withAssignment,
} from './model'
export {
  loadVirtualDesktopsStore,
  sanitizeVirtualDesktopsStore,
  saveVirtualDesktopsStore,
} from './storage'
export type {
  DesktopId,
  VirtualDesktop,
  VirtualDesktopsStore,
  VirtualDesktopsStoreV1,
} from './types'
export type { RemoveDesktopResult } from './model'
