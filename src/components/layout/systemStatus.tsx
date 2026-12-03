
import BatteryStatus from '../home/batteryStatus'
import WifiStatus from '../home/wifiStatus'

import './systemStatus.css'

function SystemStatus() {
  return (
    <div className="system-status">
      <BatteryStatus />

      <div className="system-status-divider" />

      <WifiStatus />
    </div>
  )
}

export default SystemStatus
