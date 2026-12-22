/**
 * The rhythm of the typing intro. Only the ratio between the weights matters:
 * a plain character of code weighs 1, and everything is scaled to `typeMs`.
 */
export const INTRO = {
  /** session storage key: the intro has played in this visit */
  key: "intro",
  /** from the first character to the last */
  typeMs: 920,
  /** the caret after the last character: two blinks and a fade */
  tailMs: 620,
  /** the longest wait for the web font before typing in the fallback */
  fontWaitMs: 500,
  /** a character of the headline, typed slower than code */
  headline: 2.2,
  /** pauses, on top of the character before them */
  linePause: 12,
  sentencePause: 26,
  clausePause: 10,
}

export type IntroTiming = typeof INTRO
