import { expect, test } from '@playwright/test'
import {
  DEFAULT_WIDGET_CENTER_ORDER,
  mobileDashboardWidgetOrder,
  sanitizeWidgetCenterOrder,
} from '../../src/os/widgets/center'

test.describe('Mobile widget dashboard ordering (BUN-059)', () => {
  test('demotes System Monitor without changing relative primary order', () => {
    expect(mobileDashboardWidgetOrder(DEFAULT_WIDGET_CENTER_ORDER)).toEqual([
      'weather',
      'worldClock',
      'calendar',
      'focusTimer',
      'systemMonitor',
    ])

    expect(
      mobileDashboardWidgetOrder([
        'systemMonitor',
        'focusTimer',
        'weather',
        'calendar',
        'worldClock',
      ]),
    ).toEqual([
      'focusTimer',
      'weather',
      'calendar',
      'worldClock',
      'systemMonitor',
    ])
  })

  test('still sanitizes unknown ids like the desktop helper', () => {
    const order = sanitizeWidgetCenterOrder([
      'weather',
      'nope',
      'systemMonitor',
    ])
    expect(mobileDashboardWidgetOrder(order)).toEqual([
      'weather',
      'worldClock',
      'calendar',
      'focusTimer',
      'systemMonitor',
    ])
  })
})
