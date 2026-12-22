import { useSyncExternalStore } from "react"

/**
 * Whether the start view is open over the page. The empty editor already shows
 * it: there, opening it means going to its field.
 */

let open = false
let focusOnPage: (() => void) | null = null
const listeners = new Set<() => void>()

export function setStartOpen(next: boolean) {
  open = next
  listeners.forEach((listener) => listener())
}

export function showStart() {
  if (focusOnPage) focusOnPage()
  else setStartOpen(true)
}

/** Called by the empty editor while it is on screen. Returns the undo. */
export function setStartOnPage(focus: () => void) {
  focusOnPage = focus
  return () => {
    if (focusOnPage === focus) focusOnPage = null
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const isStartOpen = () => open

export const useStartOpen = () =>
  useSyncExternalStore(subscribe, isStartOpen, () => false)
