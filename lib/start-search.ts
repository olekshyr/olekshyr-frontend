import { SITE_URL, splitLocale } from "@/lib/i18n"

/**
 * What the start view can open, and how typed text finds it. Pure: the search
 * runs in the browser over a short list.
 */

export type StartIconName =
  | "home"
  | "blog"
  | "post"
  | "projects"
  | "project"
  | "about"
  | "resume"
  | "anime"
  | "contact"

export type StartEntry = {
  /** the locale-less URL */
  path: string
  /** `blog/index.tsx` */
  file: string
  label: string
  icon: StartIconName
  /** posts only: `2026-10-28` */
  date?: string
  tags?: string[]
}

export type StartMatch = {
  entry: StartEntry
  /** positions of the matched letters in the label */
  marks: number[]
  /** the tags that matched */
  tags: string[]
}

type Hit = { score: number; at: number[] }

const startsWord = (text: string, i: number) =>
  i === 0 || /[\s/\-._:,#(]/.test(text[i - 1])

const range = (from: number, length: number) =>
  Array.from({ length }, (_, i) => from + i)

/** The best place where `text` contains `word`; the start of a word is best. */
function contains(
  text: string,
  word: string,
  /** how much a long text counts against the match */
  length = 0
): Hit | null {
  let best: Hit | null = null
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) {
    const score =
      100 +
      (startsWord(text, i) ? 50 : 0) +
      (i === 0 ? 20 : 0) -
      i * 0.4 -
      text.length * length
    if (!best || score > best.score) best = { score, at: range(i, word.length) }
  }
  return best
}

/** `jpd` finds `jp-dict`: each letter goes on from the last or starts a word. */
function abbreviates(text: string, word: string): Hit | null {
  if (word.length < 2) return null
  const at: number[] = []
  for (const letter of word) {
    const from = at.length > 0 ? at[at.length - 1] + 1 : 0
    let i = from
    while (
      i < text.length &&
      !(text[i] === letter && (startsWord(text, i) || (i === from && i > 0)))
    )
      i++
    if (i === text.length) return null
    at.push(i)
  }
  return { score: 60 - (at[at.length - 1] - at[0]) * 0.5, at }
}

/** `https://olekshyr.dev/uk/about` or `/about` -> `/about`; else `null`. */
export function addressOf(query: string): string | null {
  const host = SITE_URL.replace(/^https?:\/\//, "")
  const bare = query.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "")
  const isSite =
    bare.toLowerCase() === host || bare.toLowerCase().startsWith(`${host}/`)
  if (!isSite && !bare.startsWith("/")) return null
  const path = isSite ? bare.slice(host.length) : bare
  return splitLocale(path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/").rest
}

/** The entries that match every word of the query, the best first. */
export function searchEntries(
  entries: StartEntry[],
  query: string
): StartMatch[] {
  const address = addressOf(query)
  if (address !== null) {
    const exact = entries.find((entry) => entry.path === address)
    if (exact) return [{ entry: exact, marks: [], tags: [] }]
  }

  const words = (address ?? query)
    .toLowerCase()
    .split(/[\s/]+/)
    .filter(Boolean)
  if (words.length === 0) return []

  return entries
    .flatMap((entry, order) => {
      const label = entry.label.toLowerCase()
      const file = entry.file.toLowerCase()
      const marks = new Set<number>()
      const tags = new Set<string>()
      let score = 0

      for (const word of words) {
        const inLabel = contains(label, word, 0.15)
        const inFile = contains(file, word) ?? abbreviates(file, word)
        const inTags = (entry.tags ?? []).filter((tag) =>
          `#${tag}`.toLowerCase().includes(word)
        )
        if (!inLabel && !inFile && inTags.length === 0) return []

        inLabel?.at.forEach((i) => marks.add(i))
        inTags.forEach((tag) => tags.add(tag))
        score += Math.max(
          inLabel?.score ?? 0,
          inFile ? inFile.score - 5 : 0,
          inTags.length > 0 ? 70 : 0
        )
      }
      return [
        {
          // the given order settles ties
          score: score - order * 0.01,
          match: { entry, marks: [...marks], tags: [...tags] },
        },
      ]
    })
    .sort((a, b) => b.score - a.score)
    .map(({ match }) => match)
}

/** The rest of the label when it begins with the typed text, else nothing. */
export const completionOf = (query: string, label: string | undefined) =>
  query && label?.toLowerCase().startsWith(query.toLowerCase())
    ? label.slice(query.length)
    : ""
