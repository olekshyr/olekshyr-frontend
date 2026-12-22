import { nameOf, type OpenTab, type TabsState } from "@/lib/editor-tabs"
import { searchEntries, type StartEntry } from "@/lib/start-search"

export type StartSuggestion = {
  entry: StartEntry
  /** why it is offered; decides its wording and note */
  kind: "match" | "reopen" | "tab" | "latest" | "page"
  /** `match` only: positions of the matched letters in the label */
  marks: number[]
  /** `match` only: the tags that matched */
  tags: string[]
}

const MATCHES = 6
const PATH_MATCHES = 5
const PATH_SUGGESTIONS = 4
const SUGGESTIONS = 5
const OPEN_TABS = 3

/** Offered when there is room left. */
const PAGES = ["/", "/projects", "/about", "/blog"]
const PATH_PAGES = ["/blog", "/projects", "/resume", "/about", "/"]

const matching = (
  query: string,
  entries: StartEntry[],
  limit: number
): StartSuggestion[] =>
  searchEntries(entries, query)
    .slice(0, limit)
    .map((match) => ({ ...match, kind: "match" }))

/** A tab may show a later page of a list, or a post not in this language. */
const entryOf = ({ file, path }: OpenTab, all: StartEntry[]): StartEntry => ({
  ...(all.find((entry) => entry.file === file) ?? {
    file,
    label: nameOf(file),
    icon: "post",
  }),
  path,
})

type Candidate = [StartSuggestion["kind"], StartEntry | undefined]

/** Leaves out the open file and anything offered twice. */
function offer(candidates: Candidate[], tabs: TabsState): StartSuggestion[] {
  const seen = new Set([tabs.at === "empty" ? null : tabs.active])
  return candidates.flatMap(([kind, entry]) => {
    if (!entry || seen.has(entry.file)) return []
    seen.add(entry.file)
    return [{ entry, kind, marks: [], tags: [] }]
  })
}

const pagesAt = (paths: string[], pages: StartEntry[]): Candidate[] =>
  paths.map((path) => ["page", pages.find((entry) => entry.path === path)])

/** What the `path` design lists: matches, or the last closed tab and pages. */
export function suggestPages(
  query: string,
  pages: StartEntry[],
  posts: StartEntry[],
  tabs: TabsState
): StartSuggestion[] {
  const all = [...pages, ...posts]
  if (query.trim()) return matching(query, all, PATH_MATCHES)
  const last = tabs.closed.at(-1)
  return offer(
    [["reopen", last && entryOf(last, all)], ...pagesAt(PATH_PAGES, pages)],
    tabs
  ).slice(0, PATH_SUGGESTIONS)
}

/** What the `terminal` design lists: the same as `path`, then the latest post. */
export function suggestLines(
  query: string,
  pages: StartEntry[],
  posts: StartEntry[],
  tabs: TabsState
): StartSuggestion[] {
  const lines = suggestPages(query, pages, posts, tabs)
  if (query.trim()) return lines
  // last, because posts may load later and must not move the other lines
  const latest = offer([["latest", posts[0]]], tabs).filter(
    ({ entry }) => !lines.some((line) => line.entry.file === entry.file)
  )
  return [...lines, ...latest]
}

/** What the `glass` design lists: matches, or before typing the likely next steps. */
export function suggest(
  query: string,
  pages: StartEntry[],
  posts: StartEntry[],
  tabs: TabsState
): StartSuggestion[] {
  const all = [...pages, ...posts]
  if (query.trim()) return matching(query, all, MATCHES)

  const last = tabs.closed.at(-1)
  return offer(
    [
      ["reopen", last && entryOf(last, all)],
      ...tabs.recent
        .filter((file) => file !== tabs.active)
        .slice(0, OPEN_TABS)
        .flatMap((file) => tabs.tabs.filter((tab) => tab.file === file))
        .map((tab): Candidate => ["tab", entryOf(tab, all)]),
      ["latest", posts[0]],
      ...pagesAt(PAGES, pages),
    ],
    tabs
  ).slice(0, SUGGESTIONS)
}
