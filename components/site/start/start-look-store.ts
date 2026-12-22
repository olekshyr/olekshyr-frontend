import { useSyncExternalStore } from "react"

import { START_LOOK_KEY, startLookOf, type StartLook } from "@/lib/start-look"

/** The chosen design. CSS reads it from <html>, so <html> is where it is kept. */

const listeners = new Set<() => void>()

export const getLook = (): StartLook =>
  startLookOf(document.documentElement.dataset.startLook)

function apply(look: StartLook) {
  if (look === getLook()) return
  if (look === "path") delete document.documentElement.dataset.startLook
  else document.documentElement.dataset.startLook = look
  listeners.forEach((listener) => listener())
}

export function setLook(look: StartLook) {
  try {
    localStorage.setItem(START_LOOK_KEY, look)
  } catch {
    // storage unavailable: the choice lasts until the next page load
  }
  apply(look)
}

/** Takes over the stored choice: 404 pages do not run the head script. */
export function syncLook() {
  try {
    apply(startLookOf(localStorage.getItem(START_LOOK_KEY)))
  } catch {
    // see above
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** `path` on the server and while hydrating. */
export const useLook = () =>
  useSyncExternalStore(subscribe, getLook, (): StartLook => "path")
