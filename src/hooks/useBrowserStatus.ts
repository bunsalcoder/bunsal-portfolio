/**
 * Browser-exposed connectivity / power status for Control Center.
 * Never invents Wi-Fi, Bluetooth, or OS-level hardware state.
 */

import { useEffect, useState } from 'react'
import {
  getNavigatorConnection,
  readNetworkConnection,
  type NetworkReading,
} from '../os/systemMonitor'

export type BatteryReading =
  | { status: 'pending' }
  | { status: 'unsupported' }
  | {
      status: 'supported'
      /** 0–1 charge fraction from Battery Status API. */
      level: number
      charging: boolean
    }

export type BrowserStatus = {
  network: NetworkReading
  battery: BatteryReading
}

type BatteryManagerLike = {
  level: number
  charging: boolean
  addEventListener?: (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => void
  removeEventListener?: (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => void
}

function readNetwork(): NetworkReading {
  const online =
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  return readNetworkConnection(online, getNavigatorConnection())
}

function readBatteryFromManager(battery: BatteryManagerLike): BatteryReading {
  if (
    typeof battery.level !== 'number' ||
    !Number.isFinite(battery.level) ||
    battery.level < 0 ||
    battery.level > 1
  ) {
    return { status: 'unsupported' }
  }
  return {
    status: 'supported',
    level: battery.level,
    charging: Boolean(battery.charging),
  }
}

function getBatteryApi(): (() => Promise<BatteryManagerLike>) | null {
  if (typeof navigator === 'undefined') return null
  const nav = navigator as Navigator & {
    getBattery?: () => Promise<BatteryManagerLike>
  }
  return typeof nav.getBattery === 'function' ? nav.getBattery.bind(nav) : null
}

function getInitialBattery(): BatteryReading {
  return getBatteryApi() ? { status: 'pending' } : { status: 'unsupported' }
}

export function useBrowserStatus(): BrowserStatus {
  const [network, setNetwork] = useState<NetworkReading>(readNetwork)
  const [battery, setBattery] = useState<BatteryReading>(getInitialBattery)

  useEffect(() => {
    const refreshNetwork = () => setNetwork(readNetwork())
    window.addEventListener('online', refreshNetwork)
    window.addEventListener('offline', refreshNetwork)

    const connection = getNavigatorConnection()
    let connectionListening = false
    if (
      connection &&
      typeof connection.addEventListener === 'function' &&
      typeof connection.removeEventListener === 'function'
    ) {
      connection.addEventListener('change', refreshNetwork)
      connectionListening = true
    }

    return () => {
      window.removeEventListener('online', refreshNetwork)
      window.removeEventListener('offline', refreshNetwork)
      if (connectionListening && connection?.removeEventListener) {
        connection.removeEventListener('change', refreshNetwork)
      }
    }
  }, [])

  useEffect(() => {
    const getBattery = getBatteryApi()
    if (!getBattery) return

    let cancelled = false
    let manager: BatteryManagerLike | null = null

    const onBatteryChange = () => {
      if (!manager || cancelled) return
      setBattery(readBatteryFromManager(manager))
    }

    getBattery()
      .then((result) => {
        if (cancelled) return
        manager = result
        setBattery(readBatteryFromManager(result))
        result.addEventListener?.('levelchange', onBatteryChange)
        result.addEventListener?.('chargingchange', onBatteryChange)
      })
      .catch(() => {
        if (!cancelled) setBattery({ status: 'unsupported' })
      })

    return () => {
      cancelled = true
      manager?.removeEventListener?.('levelchange', onBatteryChange)
      manager?.removeEventListener?.('chargingchange', onBatteryChange)
    }
  }, [])

  return { network, battery }
}
