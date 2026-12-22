import { expect, it } from "vitest"

import { isQuit, startsQuit } from "./quit-command"

it("knows the ways out of vim", () => {
  for (const command of [":q", ":q!", ":wq", ":x", " :Q ", "：ｑ", ":й"])
    expect(isQuit(command)).toBe(true)
  for (const text of ["", ":", "q", ":w", ":quiet", "a :q"])
    expect(isQuit(text)).toBe(false)
})

it("recognizes a command that is still being typed", () => {
  for (const text of [":", ":w", ":qu", ":q"]) expect(startsQuit(text)).toBe(true)
  for (const text of ["", " ", "q", ":help"]) expect(startsQuit(text)).toBe(false)
})
