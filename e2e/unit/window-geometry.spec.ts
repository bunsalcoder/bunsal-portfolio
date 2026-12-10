import { expect, test } from '@playwright/test'
import {
  cascadeOpenRect,
  createDefaultRect,
  WINDOW_CASCADE,
} from '../../src/os/windowGeometry'

test.describe('Window cascade geometry', () => {
  test('first window stays at the default centered rect', () => {
    const preferred = { width: 1080, height: 720 }
    const stage = { getBoundingClientRect: () => ({ width: 1440, height: 856 }) } as HTMLElement
    const base = createDefaultRect(preferred, stage)
    const first = cascadeOpenRect(preferred, 0, stage)
    expect(first).toEqual(base)
  })

  test('additional windows offset by cascade steps and wrap', () => {
    const preferred = { width: 1080, height: 720 }
    const stage = { getBoundingClientRect: () => ({ width: 1440, height: 856 }) } as HTMLElement
    const base = createDefaultRect(preferred, stage)

    const second = cascadeOpenRect(preferred, 1, stage)
    expect(second.x).toBe(base.x + WINDOW_CASCADE.stepX)
    expect(second.y).toBe(base.y + WINDOW_CASCADE.stepY)
    expect(second.width).toBe(base.width)
    expect(second.height).toBe(base.height)

    const wrapped = cascadeOpenRect(preferred, WINDOW_CASCADE.maxSteps, stage)
    expect(wrapped).toEqual(base)

    const afterWrap = cascadeOpenRect(preferred, WINDOW_CASCADE.maxSteps + 2, stage)
    expect(afterWrap.x).toBe(base.x + WINDOW_CASCADE.stepX * 2)
    expect(afterWrap.y).toBe(base.y + WINDOW_CASCADE.stepY * 2)
  })

  test('cascade remains inside the stage bounds', () => {
    const preferred = { width: 1080, height: 720, minWidth: 720, minHeight: 500 }
    const stage = { getBoundingClientRect: () => ({ width: 1100, height: 700 }) } as HTMLElement
    for (let i = 0; i < WINDOW_CASCADE.maxSteps * 2; i += 1) {
      const rect = cascadeOpenRect(preferred, i, stage)
      expect(rect.x).toBeGreaterThanOrEqual(0)
      expect(rect.y).toBeGreaterThanOrEqual(0)
      expect(rect.x + Math.min(72, rect.width)).toBeLessThanOrEqual(1100 + 1)
      expect(rect.y).toBeLessThanOrEqual(700)
    }
  })
})
