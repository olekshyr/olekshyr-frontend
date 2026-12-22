import { useSyncExternalStore } from "react"

/** Letters pressed with Alt. Ctrl+P and Ctrl+K (Cmd on a Mac) open the start view. */
export const ALT_KEYS = {
  close: "w",
  reopen: "t",
  home: "h",
  latest: "l",
} as const

const isMac = () => /mac|iphone|ipad/i.test(navigator.userAgent)

const never = () => () => {}

/** False on the server and while hydrating. */
export const useIsMac = () => useSyncExternalStore(never, isMac, () => false)

/**
 * The Latin letter of a pressed key. A Cyrillic layout and Alt on a Mac type
 * something else, so there the position of the key counts.
 */
export const letterOf = ({ key, code }: KeyboardEvent) =>
  /^[a-z]$/i.test(key) ? key.toLowerCase() : code.replace("Key", "").toLowerCase()

/** What a key press asks for: the start view, or one of `ALT_KEYS`. */
export function hotkeyOf(
  event: KeyboardEvent
): "start" | keyof typeof ALT_KEYS | null {
  const { altKey, ctrlKey, metaKey, shiftKey } = event
  if (event.isComposing || shiftKey) return null
  const letter = letterOf(event)

  const [command, other] = isMac() ? [metaKey, ctrlKey] : [ctrlKey, metaKey]
  if (command && !other && !altKey) return letter === "p" || letter === "k" ? "start" : null

  // AltGr, which types letters, reports itself as Ctrl+Alt on Windows
  if (!altKey || ctrlKey || metaKey) return null
  const names = Object.keys(ALT_KEYS) as (keyof typeof ALT_KEYS)[]
  return names.find((name) => ALT_KEYS[name] === letter) ?? null
}
