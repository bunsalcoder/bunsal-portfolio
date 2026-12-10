import { createContext, useContext, type ReactNode } from 'react'

type MobileShellContextValue = {
  goHome: () => void
  openSwitcher: () => void
  openControlCenter: () => void
  openWidgets: () => void
}

const MobileShellContext = createContext<MobileShellContextValue | null>(null)

export function MobileShellProvider({
  value,
  children,
}: {
  value: MobileShellContextValue
  children: ReactNode
}) {
  return (
    <MobileShellContext.Provider value={value}>
      {children}
    </MobileShellContext.Provider>
  )
}

export function useMobileShell() {
  const ctx = useContext(MobileShellContext)
  if (!ctx) {
    throw new Error('useMobileShell must be used within MobileShellProvider')
  }
  return ctx
}

export function useMobileShellOptional() {
  return useContext(MobileShellContext)
}
