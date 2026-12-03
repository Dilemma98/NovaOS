
import { Preferences } from '@capacitor/preferences'

export type HomeWatchCamera = {
  id: string
  name: string
  address: string
}

const CAMERAS_KEY = 'novaos-homewatch-cameras'

// Get all saved cameras
export async function getCameras(): Promise<HomeWatchCamera[]> {
  const { value } = await Preferences.get({
    key: CAMERAS_KEY,
  })

  if (!value) {
    return []
  }

  try {
    return JSON.parse(value) as HomeWatchCamera[]
  } catch (error) {
    console.error('Could not load cameras:', error)
    return []
  }
}

// Save a camera
export async function saveCamera(
  camera: HomeWatchCamera,
): Promise<void> {
  const cameras = await getCameras()

  const existingIndex = cameras.findIndex(
    (item) => item.id === camera.id,
  )

  if (existingIndex >= 0) {
    cameras[existingIndex] = camera
  } else {
    cameras.push(camera)
  }

  await Preferences.set({
    key: CAMERAS_KEY,
    value: JSON.stringify(cameras),
  })
}

// Delete a camera
export async function deleteCamera(id: string): Promise<void> {
  const cameras = await getCameras()

  const updatedCameras = cameras.filter(
    (camera) => camera.id !== id,
  )

  await Preferences.set({
    key: CAMERAS_KEY,
    value: JSON.stringify(updatedCameras),
  })
}

// Home Mode camera widgets
const HOME_WIDGET_CAMERAS_KEY = 'novaos-homewatch-home-widgets'

// Get cameras selected for Home Mode
export async function getHomeWidgetCameras(): Promise<string[]> {
  const { value } = await Preferences.get({
    key: HOME_WIDGET_CAMERAS_KEY,
  })

  if (!value) return []

  try {
    return JSON.parse(value) as string[]
  } catch (error) {
    console.error('Could not load HomeWatch widget cameras:', error)
    return []
  }
}

// Save cameras selected for Home Mode
export async function saveHomeWidgetCameras(ids: string[]): Promise<void> {
  await Preferences.set({
    key: HOME_WIDGET_CAMERAS_KEY,
    value: JSON.stringify(ids),
  })
}
