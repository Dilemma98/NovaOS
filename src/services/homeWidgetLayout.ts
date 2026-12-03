
import { Preferences } from '@capacitor/preferences'

export type HomeWidgetPosition = {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  maxW?: number
  minH?: number
  maxH?: number
  isDraggable?: boolean
  isResizable?: boolean
  resizeHandles?: ('s' | 'w' | 'e' | 'n' | 'sw' | 'nw' | 'se' | 'ne')[]
}

const LAYOUT_KEY = 'novaos-home-widget-layout'

// Loads saved widget positions
export async function getHomeWidgetLayout(): Promise<HomeWidgetPosition[] | null> {
  try {
    const { value } = await Preferences.get({ key: LAYOUT_KEY })

    if (!value) return null

    return JSON.parse(value) as HomeWidgetPosition[]
  } catch (error) {
    console.error('Could not load home widget layout:', error)
    return null
  }
}

// Saves widget positions
export async function saveHomeWidgetLayout(
  layout: HomeWidgetPosition[]
): Promise<void> {
  try {
    await Preferences.set({
      key: LAYOUT_KEY,
      value: JSON.stringify(layout)
    })
  } catch (error) {
    console.error('Could not save home widget layout:', error)
  }
}
