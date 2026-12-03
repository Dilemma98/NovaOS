import { registerPlugin } from '@capacitor/core'

export type WifiSecurity =
  | 'OPEN'
  | 'WPA2'
  | 'WPA3'
  | 'WEP'
  | 'ENTERPRISE'

export type WifiNetwork = {
  ssid: string
  signal: number
  frequency: number
  secure: boolean
  security: WifiSecurity
  connected: boolean
}

export type ConnectWifiOptions = {
  ssid: string
  password?: string
  security: WifiSecurity
}

type ConnectWifiResult = {
  saved: boolean
}

type WifiScannerPlugin = {
  scanNetworks(): Promise<{
    networks: WifiNetwork[]
  }>

  connectToNetwork(
    options: ConnectWifiOptions
  ): Promise<ConnectWifiResult>
}

const WifiScanner = registerPlugin<WifiScannerPlugin>('WifiScanner')

export async function scanWifiNetworks(): Promise<WifiNetwork[]> {
  const result = await WifiScanner.scanNetworks()

  return result.networks.sort((a, b) => b.signal - a.signal)
}

export async function connectToWifiNetwork(
  options: ConnectWifiOptions
): Promise<ConnectWifiResult> {
  return WifiScanner.connectToNetwork(options)
}