import { Preferences } from '@capacitor/preferences'

// Available widget sizes
export type WidgetSize = 'small' | 'medium' | 'large'

// Available widget colors
export type WidgetColor =
  | "purple"
  | "blue"
  | "pink"
  | "orange"
  | "yellow"
  | "red"
  | "cyan"
  | "neutral"
  | "green"
  | "emerald"
  | "lime"
  | "teal"
  | "sky"
  | "indigo"
  | "violet"
  | "fuchsia"
  | "rose"
  | "amber"
  | "brown"
  | "slate";

// Settings for one home screen widget
export type HomeWidgetSettings = {
  size: WidgetSize
  color: WidgetColor
}

// Stores all widget settings
const WIDGET_SETTINGS_KEY = 'novaos-home-widget-settings'

// Retrieves saved widget settings
export async function getHomeWidgetSettings(): Promise<Record<string, HomeWidgetSettings>> {
  const { value } = await Preferences.get({
    key: WIDGET_SETTINGS_KEY
  })

  if (!value) {
    return {}
  }

  return JSON.parse(value) as Record<string, HomeWidgetSettings>
}

// Saves settings for one widget
export async function saveHomeWidgetSettings(
  packageName: string,
  settings: HomeWidgetSettings
): Promise<void> {
  const allSettings = await getHomeWidgetSettings()

  allSettings[packageName] = settings

  await Preferences.set({
    key: WIDGET_SETTINGS_KEY,
    value: JSON.stringify(allSettings)
  })
}