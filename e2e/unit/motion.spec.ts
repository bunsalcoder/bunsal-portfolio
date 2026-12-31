import { expect, test } from '@playwright/test'
import { EASE_OUT, MOTION } from '../../src/os/designTokens'
import {
  motionTransition,
  osStaggerDelay,
  osTransition,
} from '../../src/os/motion'

test.describe('Motion system', () => {
  test('MOTION tokens match BUN-080 timing direction', () => {
    expect(MOTION.fast).toBe(150)
    expect(MOTION.normal).toBe(200)
    expect(MOTION.smooth).toBe(280)
    expect(MOTION.theme).toBe(300)
    expect(MOTION.themeReveal).toBe(1100)
  })

  test('EASE_OUT is a timed ease-out curve (no spring)', () => {
    expect(EASE_OUT).toEqual([0.22, 1, 0.36, 1])
    expect(motionTransition.fast.ease).toEqual(EASE_OUT)
    expect(motionTransition.normal.ease).toEqual(EASE_OUT)
    expect(motionTransition.smooth.ease).toEqual(EASE_OUT)
    expect(motionTransition.theme.ease).toEqual(EASE_OUT)
  })

  test('osTransition collapses to instant when reduced', () => {
    expect(osTransition(true, 'smooth')).toEqual({ duration: 0 })
    expect(osTransition(false, 'fast')).toEqual(motionTransition.fast)
    expect(osTransition(false, 'normal')).toEqual(motionTransition.normal)
  })

  test('osStaggerDelay is zero under reduced motion', () => {
    expect(osStaggerDelay(true, 3, 0.04, 4)).toBe(0)
    expect(osStaggerDelay(false, 3, 0.04, 4)).toBe(0.12)
    expect(osStaggerDelay(false, 9, 0.04, 4)).toBe(0.16)
  })
})
