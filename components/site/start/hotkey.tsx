"use client"

import { ALT_KEYS, useIsMac } from "./hotkeys"

/** `Alt T`, or `⌥T` on a Mac. Hidden where there is no keyboard. */
export function Hotkey({ name }: { name: keyof typeof ALT_KEYS }) {
  const letter = ALT_KEYS[name].toUpperCase()
  return (
    <kbd className="font-mono pointer-coarse:hidden">
      {useIsMac() ? `⌥${letter}` : `Alt ${letter}`}
    </kbd>
  )
}
