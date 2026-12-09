import { createContext, useContext, type ReactNode } from 'react'
import type { OsViewportMode } from '../hooks/useOsViewport'

type OsPresentationValue = {
  mode: OsViewportMode
}

const OsPresentationContext = createContext<OsPresentationValue>({
  mode: 'desktop',
})

export function OsPresentationProvider({
  mode,
  children,
}: {
  mode: OsViewportMode
  children: ReactNode
}) {
  return (
    <OsPresentationContext.Provider value={{ mode }}>
      {children}
    </OsPresentationContext.Provider>
  )
}

export function useOsPresentation() {
  return useContext(OsPresentationContext)
}
