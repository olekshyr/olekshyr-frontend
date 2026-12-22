/**
 * The rhythm of the typing intro, in ms. The headline is typed the way a person
 * types; the code around it goes faster, as with an editor completing it.
 */
export const INTRO = {
  /** set on `window` once the intro has played: a refresh plays it again */
  flag: "introPlayed",
  /** an average character of the headline */
  headlineMs: 38,
  /** a character of code */
  codeMs: 10,
  /** pauses, on top of the character before them */
  linePause: 80,
  headlinePause: 160,
  sentencePause: 220,
  clausePause: 90,
  /** the caret after the last character: this long on, then off, twice */
  blinkMs: 530,
  /** the caret at the very end */
  fadeMs: 500,
  /** the longest wait for the web font before typing in the fallback */
  fontWaitMs: 500,
}

export type IntroTiming = typeof INTRO
