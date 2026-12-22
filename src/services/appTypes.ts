
import type { InstalledApp } from './appLauncher'
import type { NativeApp } from './nativeApps'

// Defines a common app structure for the NovaOS app library
export type NovaApp = {
  id: string
  name: string
  icon?: NativeApp['icon'] | string
  type: 'android' | 'native'
  packageName?: string
}

// Converts an installed Android app into a common NovaOS app
export function mapAndroidApp(app: InstalledApp): NovaApp {
  return {
    id: app.packageName,
    name: app.name,
    icon: `data:image/png;base64,${app.icon}`,
    type: 'android',
    packageName: app.packageName
  }
}

// Converts a built-in NovaOS app into a common NovaOS app
export function mapNativeApp(app: NativeApp): NovaApp {
  return {
    id: app.id,
    name: app.name,
    icon: app.icon,
    type: 'native'
  }
}
