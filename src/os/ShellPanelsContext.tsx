import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type ShellPanelId =
  | 'menu'
  | 'theme'
  | 'notify'
  | 'widgets'
  | 'control'
  | 'spaces'
  | null

type ShellPanelsContextValue = {
  openPanel: ShellPanelId
  setOpenPanel: (panel: ShellPanelId) => void
  togglePanel: (panel: Exclude<ShellPanelId, null>) => void
  openWidgetCenter: () => void
  openNotificationCenter: () => void
  openControlCenter: () => void
  closePanels: () => void
}

const ShellPanelsContext = createContext<ShellPanelsContextValue | null>(null)

export function ShellPanelsProvider({ children }: { children: ReactNode }) {
  const [openPanel, setOpenPanel] = useState<ShellPanelId>(null)

  const togglePanel = useCallback((panel: Exclude<ShellPanelId, null>) => {
    setOpenPanel((prev) => (prev === panel ? null : panel))
  }, [])

  const closePanels = useCallback(() => setOpenPanel(null), [])

  const openWidgetCenter = useCallback(() => setOpenPanel('widgets'), [])
  const openNotificationCenter = useCallback(() => setOpenPanel('notify'), [])
  const openControlCenter = useCallback(() => setOpenPanel('control'), [])

  const value = useMemo(
    () => ({
      openPanel,
      setOpenPanel,
      togglePanel,
      openWidgetCenter,
      openNotificationCenter,
      openControlCenter,
      closePanels,
    }),
    [
      closePanels,
      openControlCenter,
      openNotificationCenter,
      openPanel,
      openWidgetCenter,
      togglePanel,
    ],
  )

  return (
    <ShellPanelsContext.Provider value={value}>
      {children}
    </ShellPanelsContext.Provider>
  )
}

export function useShellPanels() {
  const ctx = useContext(ShellPanelsContext)
  if (!ctx) {
    throw new Error('useShellPanels must be used within ShellPanelsProvider')
  }
  return ctx
}
