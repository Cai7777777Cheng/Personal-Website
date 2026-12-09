// Earlier builds stored a successful password in sessionStorage under
// `about-unlocked`, which let later About clicks skip the dialog.
// A correct password applies only to the current view. Drop the old key.
const LEGACY_UNLOCK_KEY = 'about-unlocked'

try {
  sessionStorage.removeItem(LEGACY_UNLOCK_KEY)
} catch {
  // Storage can be blocked. The gate does not read it.
}

export function matchesAboutPassword(value: string) {
  return value === '7777777'
}
