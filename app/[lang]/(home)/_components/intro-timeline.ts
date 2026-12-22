import type { IntroTiming } from "./hero-intro.constants"

export type IntroLine = {
  /** the characters on screen, in order */
  text: string
  headline: boolean
}

export type IntroTimeline = {
  /** when the caret enters the line, in ms */
  start: number
  /** when each character appears, in ms */
  times: number[]
}[]

/**
 * When each character of the hero is typed. Words come in bursts of slightly
 * different speed, with pauses after punctuation and at line ends; indentation
 * is there at once, as an editor inserts it. The rhythm is the same every time.
 *
 * Runs from an inline script as well: it must not use anything outside itself.
 */
export function introTimeline(
  lines: IntroLine[],
  timing: IntroTiming
): IntroTimeline {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let now = 0

  const plan = lines.map(({ text, headline }) => {
    const start = now
    const times: number[] = []
    let word = 1
    let indent = true
    for (let i = 0; i < text.length; i++) {
      const blank = text[i].trim() === ""
      if (!blank) indent = false
      if (blank) word = 0.6 + random() * 0.9
      if (!indent)
        now += (headline ? timing.headline : 1) * word * (0.8 + random() * 0.4)
      times.push(now)

      if (i === text.length - 1) continue
      if (/[。！？]/.test(text[i]) || /[.!?]\s/.test(text.slice(i, i + 2)))
        now += timing.sentencePause
      else if (/[,、]/.test(text[i])) now += timing.clausePause
    }
    now += timing.linePause
    return { start, times }
  })

  // nothing comes after the last line, so it has no pause
  const scale = timing.typeMs / (now - timing.linePause)
  return plan.map(({ start, times }) => ({
    start: start * scale,
    times: times.map((time) => time * scale),
  }))
}
