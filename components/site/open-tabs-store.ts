import { useSyncExternalStore } from "react"

import { NO_TABS, parseTabs, type TabsState } from "@/lib/editor-tabs"

import { TABS_KEY } from "./open-tabs.constants"

/** The open tabs of this browser tab, kept in `sessionStorage`. */

let state: TabsState | null = null
const listeners = new Set<() => void>()

export function getTabs(): TabsState {
  if (state === null) {
    try {
      state = parseTabs(sessionStorage.getItem(TABS_KEY))
    } catch {
      // storage unavailable: the tabs last until the next page load
      state = NO_TABS
    }
  }
  return state
}

export function setTabs(next: TabsState) {
  state = next
  try {
    const { tabs, active, recent, closed } = next
    sessionStorage.setItem(
      TABS_KEY,
      JSON.stringify({ tabs, active, recent, closed })
    )
  } catch {
    // see above
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** `NO_TABS` itself on the server and while hydrating. */
export const useTabs = () =>
  useSyncExternalStore(subscribe, getTabs, () => NO_TABS)

/** For tests: forgets everything, as a new browser tab would. */
export function resetTabs() {
  state = null
  sessionStorage.removeItem(TABS_KEY)
}
