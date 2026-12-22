import type { TAB } from "./open-tabs.constants"

/*
  These run as inline scripts, turned to text with `toString()`: they may use
  only their arguments and the browser.
*/

/** Scrolls the strip, and nothing else, until the tab is in view. */
export function revealTab(strip: HTMLElement, tab: HTMLElement) {
  const left = tab.offsetLeft
  const right = left + tab.offsetWidth
  if (left < strip.scrollLeft) strip.scrollLeft = left
  else if (right > strip.scrollLeft + strip.clientWidth)
    strip.scrollLeft = right - strip.clientWidth
}

/**
 * Draws the stored tabs around the open one before the first paint. The server
 * only knows the open file; without this the strip would jump on every reload.
 * React replaces them with working tabs when it hydrates.
 */
export function fillTabs(
  strip: HTMLElement,
  reveal: typeof revealTab,
  key: string,
  file: string,
  /** `/uk`, or nothing for English */
  prefix: string,
  look: typeof TAB
) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "{}")
    const tabs: { file: string; path: string }[] = stored.tabs || []
    const name = (of: string) => of.slice(of.lastIndexOf("/") + 1)
    const folder = (of: string) => {
      const shared = tabs
        .concat({ file, path: "" })
        .some((tab) => tab.file !== of && name(tab.file) === name(of))
      return shared ? of.slice(0, -name(of).length - 1) : ""
    }
    const [before, open, after] = Array.from(strip.children) as HTMLElement[]

    let at = tabs.findIndex((tab) => tab.file === file)
    const known = at >= 0
    if (!known) {
      const active = tabs.findIndex((tab) => tab.file === stored.active)
      at = active >= 0 ? active + 1 : tabs.length
    }
    tabs.forEach((tab, i) => {
      if (tab.file === file || !/^\/(?!\/)/.test(tab.path)) return
      const box = document.createElement("div")
      box.className = `${look.box} ${look.off}`
      const link = document.createElement("a")
      link.className = look.link
      link.href = tab.path === "/" ? prefix || "/" : prefix + tab.path
      link.textContent = name(tab.file)
      const label = document.createElement("span")
      label.className = look.folder
      label.textContent = folder(tab.file)
      link.append(label)
      const close = document.createElement("span")
      close.className = `${look.close} ${look.closeOff}`
      box.append(link, close)
      ;(i < at ? before : after).append(box)
    })
    const label = open.querySelector("a > span")
    if (label) label.textContent = folder(file)
    reveal(strip, open)
  } catch {
    // nothing stored, or no storage: the open file is enough
  }
}
