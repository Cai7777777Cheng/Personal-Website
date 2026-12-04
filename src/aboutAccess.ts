const SESSION_KEY = 'about-unlocked'

export function isAboutUnlocked() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function rememberAboutUnlock() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // The in-memory unlock still covers this view if storage is blocked.
  }
}

export function matchesAboutPassword(value: string) {
  return value === '7777777'
}
