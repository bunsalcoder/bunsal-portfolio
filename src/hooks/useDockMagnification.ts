import { useCallback, useRef, useState, type MouseEvent } from 'react'
import { DOCK_MAG } from '../os/designTokens'

export function useDockMagnification(enabled = true) {
  const dockRef = useRef<HTMLElement | null>(null)
  const [scales, setScales] = useState<number[]>([])

  const onMove = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!enabled) return
      const dock = dockRef.current
      if (!dock) return
      const buttons = [...dock.querySelectorAll<HTMLElement>('[data-dock-item]')]
      if (!buttons.length) return

      const next = buttons.map((btn) => {
        const rect = btn.getBoundingClientRect()
        const mid = rect.left + rect.width / 2
        const dist = Math.abs(event.clientX - mid)
        if (dist > DOCK_MAG.influence) return 1
        const t = 1 - dist / DOCK_MAG.influence
        return 1 + (DOCK_MAG.maxScale - 1) * t * t
      })
      setScales(next)
    },
    [enabled],
  )

  const onLeave = useCallback(() => {
    setScales([])
  }, [])

  return { dockRef, scales, onMove, onLeave }
}
