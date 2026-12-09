/** Dedicated localStorage key — do not reuse desktop prefs. */
export const VIRTUAL_DESKTOPS_STORAGE_KEY = 'os-virtual-desktops'

export const VIRTUAL_DESKTOPS_STORE_VERSION = 1 as const

export const DEFAULT_DESKTOP_NAME = 'Desktop 1'

/** Soft cap so Mission Control / menubar stay usable. */
export const MAX_VIRTUAL_DESKTOPS = 9
