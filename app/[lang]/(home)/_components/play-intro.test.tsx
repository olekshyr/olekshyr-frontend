import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { INTRO } from "./hero-intro.constants"
import { introTimeline } from "./intro-timeline"
import { playIntro } from "./play-intro"

const HERO =
  '<div><div><span>1</span><div>const <b>a</b></div></div></div><div id="overlay"></div>'

/** Loads the page and plays the intro; returns the overlay's content. */
function load({ reducedMotion = false } = {}) {
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }))
  document.body.innerHTML = HERO
  const overlay = document.getElementById("overlay")!
  playIntro(overlay, introTimeline, INTRO)
  return overlay.children
}

beforeEach(() => {
  sessionStorage.clear()
  // happy-dom has neither layout nor animations
  vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 10, 20)
  )
  Element.prototype.animate = vi.fn(
    () => ({ pause() {}, cancel() {} }) as unknown as Animation
  )
  vi.stubGlobal("requestAnimationFrame", () => 0)
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  )
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: Object.assign(new EventTarget(), { ready: Promise.resolve() }),
  })
})

afterEach(() => vi.restoreAllMocks())

it("plays once per visit", () => {
  expect(load().length).toBeGreaterThan(0)
  expect(load()).toHaveLength(0)
})

it("does not play with reduced motion", () => {
  expect(load({ reducedMotion: true })).toHaveLength(0)
})

it("does not play without session storage", () => {
  vi.stubGlobal("sessionStorage", {
    getItem() {
      throw new Error("denied")
    },
  })
  expect(load()).toHaveLength(0)
  vi.unstubAllGlobals()
})

it("leaves the text alone", () => {
  load()
  expect(document.body.firstElementChild).toHaveTextContent("1const a")
})

it("ends as soon as the reader does something", () => {
  const overlay = load()
  dispatchEvent(new Event("keydown"))
  expect(overlay).toHaveLength(0)
})
