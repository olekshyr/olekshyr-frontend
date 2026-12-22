import { describe, expect, it } from "vitest"

import { INTRO } from "./hero-intro.constants"
import { introTimeline } from "./intro-timeline"

const LINES = [
  { text: "export default function Home() {", headline: false },
  { text: "Frontend first. Full stack, when it counts.", headline: true },
  { text: "\u00a0\u00a0)", headline: false },
  { text: "}", headline: false },
]
const plan = introTimeline(LINES, INTRO)
/** The time between a character and the next one. */
const gapAfter = (line: number, char: number) =>
  plan[line].times[char + 1] - plan[line].times[char]

describe("introTimeline", () => {
  it("times every character, in order", () => {
    expect(plan.map((line) => line.times.length)).toEqual(
      LINES.map((line) => line.text.length)
    )
    const all = plan.flatMap((line) => [line.start, ...line.times])
    expect(all).toEqual([...all].sort((a, b) => a - b))
    expect(all[0]).toBe(0)
  })

  it("does not type at a uniform speed", () => {
    const gaps = Array.from({ length: 10 }, (_, i) => gapAfter(0, i))
    expect(new Set(gaps.map((gap) => gap.toFixed(3))).size).toBeGreaterThan(5)
  })

  it("pauses after a sentence, a comma and a line, in that order", () => {
    const text = LINES[1].text
    const sentence = gapAfter(1, text.indexOf("."))
    const comma = gapAfter(1, text.indexOf(","))
    const letter = gapAfter(1, 3)
    expect(sentence).toBeGreaterThan(comma)
    expect(comma).toBeGreaterThan(letter * 2)
    expect(plan[1].start - plan[0].times.at(-1)!).toBeGreaterThan(
      gapAfter(0, 3) * 2
    )
  })

  it("pauses after Japanese punctuation, which has no space after it", () => {
    const text = "まずフロント。必要なら"
    const [{ times }] = introTimeline([{ text, headline: true }], INTRO)
    const at = text.indexOf("。")
    expect(times[at + 1] - times[at]).toBeGreaterThan((times[2] - times[1]) * 2)
  })

  it("types the headline at a speed a person could", () => {
    const { start, times } = plan[1]
    const average = (times.at(-1)! - start) / times.length
    expect(average).toBeGreaterThan(30)
    expect(average).toBeLessThan(120)
  })

  it("inserts indentation at once", () => {
    const { start, times } = plan[2]
    expect(times.slice(0, 2)).toEqual([start, start])
    expect(times[2]).toBeGreaterThan(start)
  })
})
