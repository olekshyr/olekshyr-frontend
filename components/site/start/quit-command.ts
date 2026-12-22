import { QUIT_COMMANDS } from "./quit-command.constants"

// a Japanese input method types `：ｑ`
const plain = (query: string) => query.trim().normalize("NFKC").toLowerCase()

/** Whether the text is a vim command that quits. */
export const isQuit = (query: string) => QUIT_COMMANDS.includes(plain(query))

/** Whether it is one, or may still become one. */
export const startsQuit = (query: string) =>
  plain(query) !== "" &&
  QUIT_COMMANDS.some((command) => command.startsWith(plain(query)))

/** Asks first, then closes the browser tab. */
export function quitSite(question: string) {
  if (!confirm(question)) return
  window.close()
  // browsers let a page close only a tab with no history or one that a script
  // opened; in any other the site still goes away, and Back returns to it
  if (!window.closed) location.assign("about:blank")
}
