
import {
  Camera,
  type LucideIcon
} from 'lucide-react'

// Defines the structure of a native NovaOS app
export type NativeApp = {
  id: string
  name: string
  icon: LucideIcon
}

// Registers all built-in NovaOS apps
export const nativeApps: NativeApp[] = [
  {
    id: 'native:homeWatch',
    name: 'HomeWatch',
    icon: Camera
  }
]

// Retrieves a native app by its ID
export function getNativeApp(id: string): NativeApp | undefined {
  return nativeApps.find((app) => app.id === id)
}
