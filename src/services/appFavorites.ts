
import { Preferences } from '@capacitor/preferences'

// Stores the preference key used on the device
const FAVORITES_KEY = 'novaos-favorite-apps'

// Retrieves all saved favorite app package names
export async function getFavoriteApps(): Promise<string[]> {
  const { value } = await Preferences.get({
    key: FAVORITES_KEY
  })

  if (!value) {
    return []
  }

  return JSON.parse(value) as string[]
}

// Adds an app to favorites
export async function addFavoriteApp(packageName: string): Promise<void> {
  const favorites = await getFavoriteApps()

  if (favorites.includes(packageName)) {
    return
  }

  favorites.push(packageName)

  await Preferences.set({
    key: FAVORITES_KEY,
    value: JSON.stringify(favorites)
  })
}

// Removes an app from favorites
export async function removeFavoriteApp(packageName: string): Promise<void> {
  const favorites = await getFavoriteApps()

  const updatedFavorites = favorites.filter(
    (favorite) => favorite !== packageName
  )

  await Preferences.set({
    key: FAVORITES_KEY,
    value: JSON.stringify(updatedFavorites)
  })
}

// Checks whether an app is already a favorite
export async function isFavoriteApp(packageName: string): Promise<boolean> {
  const favorites = await getFavoriteApps()

  return favorites.includes(packageName)
}
