import { act, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

import { useAboveKeyboard } from "./use-above-keyboard"

function Window() {
  return <div ref={useAboveKeyboard()} data-testid="window" />
}

const viewport = Object.assign(new EventTarget(), {
  height: innerHeight,
  offsetTop: 0,
  scale: 1,
})

const resize = (change: Partial<typeof viewport>) =>
  act(() => {
    Object.assign(viewport, change)
    viewport.dispatchEvent(new Event("resize"))
  })

afterEach(() => vi.unstubAllGlobals())

it("fits above an on-screen keyboard, and takes the window back after it", () => {
  vi.stubGlobal("visualViewport", viewport)
  render(<Window />)
  const { style } = screen.getByTestId("window")
  expect(style.paddingBottom).toBe("")

  resize({ height: innerHeight - 300 })
  expect(style.paddingBottom).toBe("300px")

  resize({ height: innerHeight })
  expect(style.paddingBottom).toBe("")

  // pinch zoom shrinks the visible part too
  resize({ height: 300, scale: 2 })
  expect(style.paddingBottom).toBe("")
})
