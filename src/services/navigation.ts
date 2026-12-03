
export type Mode = 'home' | 'tablet' | 'kids'

type NavigationHistory = {
  [K in Mode]: string[]
}

const history: NavigationHistory = {
  home: ['start'],
  tablet: ['start'],
  kids: ['start']
}

// Adds a new page to the current mode's history
export function navigateTo(mode: Mode, page: string): void {
  history[mode].push(page)
}

// Returns to the previous page
export function goBack(mode: Mode): string | null {
  const pages = history[mode]

  if (pages.length <= 1) {
    return null
  }

  pages.pop()

  return pages[pages.length - 1]
}

// Returns the current page
export function getCurrentPage(mode: Mode): string {
  const pages = history[mode]

  return pages[pages.length - 1]
}

// Returns to the start of the selected mode
export function goHome(mode: Mode): void {
  history[mode] = ['start']
}
