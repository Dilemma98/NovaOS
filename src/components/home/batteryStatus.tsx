
import { useEffect, useState } from 'react'
import { Device } from '@capacitor/device'
import {
  BatteryFull,
  BatteryMedium,
  BatteryLow,
  BatteryCharging
} from 'lucide-react'

import './batteryStatus.css'

type BatteryStatusInfo = {
  batteryLevel: number | null
  isCharging: boolean | null
}

function BatteryStatus() {
  const [battery, setBattery] = useState<BatteryStatusInfo>({
    batteryLevel: null,
    isCharging: null
  })

  // Loads battery information
  useEffect(() => {
    let isMounted = true

    const loadBattery = async () => {
      try {
        const info = await Device.getBatteryInfo()

        if (isMounted) {
          setBattery({
            batteryLevel: info.batteryLevel ?? null,
            isCharging: info.isCharging ?? null
          })
        }
      } catch (error) {
        console.error('Could not load battery status:', error)
      }
    }

    void loadBattery()

    const interval = setInterval(() => {
      void loadBattery()
    }, 30000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  const percentage = battery.batteryLevel !== null
    ? Math.round(battery.batteryLevel * 100)
    : null

  const BatteryIcon = battery.isCharging
    ? BatteryCharging
    : percentage !== null && percentage <= 20
      ? BatteryLow
      : percentage !== null && percentage <= 60
        ? BatteryMedium
        : BatteryFull

  return (
    <div className="battery-status">
      <BatteryIcon size={20} />

      <span>
        {percentage !== null ? `${percentage}%` : '--'}
      </span>

      {battery.isCharging && (
        <span className="battery-status-detail">
          Laddar
        </span>
      )}
    </div>
  )
}

export default BatteryStatus
