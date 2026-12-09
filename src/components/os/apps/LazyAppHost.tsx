import { Suspense, useState, type ReactNode } from 'react'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'

type LazyAppHostProps = {
  id: AppId
  children: ReactNode
}

/**
 * Mounts a lazily loaded app once it has been opened at least once.
 * Keeps the module mounted after close so in-app UI state matches the
 * previous always-mounted behavior, while still excluding closed apps
 * from the initial desktop shell bundle.
 */
export function LazyAppHost({ id, children }: LazyAppHostProps) {
  const { windows } = useWindowManager()
  const isOpen = windows[id].open
  const [activated, setActivated] = useState(isOpen)

  if (isOpen && !activated) {
    setActivated(true)
  }

  if (!activated) return null

  return <Suspense fallback={null}>{children}</Suspense>
}
