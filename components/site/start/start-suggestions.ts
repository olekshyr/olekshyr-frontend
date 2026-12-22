import { nameOf, type OpenTab, type TabsState } from "@/lib/editor-tabs"
import { searchEntries, type StartEntry } from "@/lib/start-search"

export type StartSuggestion = {
  entry: StartEntry
  /** why it is offered; decides its wording */
  kind: "match" | "reopen" | "page" | "latest"
  /** `match` only: positions of the matched letters in the label */
  marks: number[]
  /** `match` only: the tags that matched */
  tags: string[]
}

const MATCHES = 5
/** Before typing: the last closed tab and pages, without the latest post. */
const SUGGESTIONS = 4
const PAGES = ["/blog", "/projects", "/resume", "/about", "/"]

/** A tab may show a later page of a list, or a post not in this language. */
const entryOf = ({ file, path }: OpenTab, all: StartEntry[]): StartEntry => ({
  ...(all.find((entry) => entry.file === file) ?? {
    file,
    label: nameOf(file),
  }),
  path,
})

/** The best matches, or before typing the likely next steps. */
export function suggest(
  query: string,
  pages: StartEntry[],
  posts: StartEntry[],
  tabs: TabsState
): StartSuggestion[] {
  const all = [...pages, ...posts]
  if (query.trim())
    return searchEntries(all, query)
      .slice(0, MATCHES)
      .map((match) => ({ ...match, kind: "match" }))

  // leaves out the open file and anything offered twice
  const seen = new Set([tabs.at === "empty" ? null : tabs.active])
  const offer = (
    kind: StartSuggestion["kind"],
    entry: StartEntry | undefined
  ): StartSuggestion[] => {
    if (!entry || seen.has(entry.file)) return []
    seen.add(entry.file)
    return [{ entry, kind, marks: [], tags: [] }]
  }

  const last = tabs.closed.at(-1)
  return [
    ...[
      ...offer("reopen", last && entryOf(last, all)),
      ...PAGES.flatMap((path) =>
        offer("page", pages.find((entry) => entry.path === path))
      ),
    ].slice(0, SUGGESTIONS),
    // last, because posts may load later and must not move the other lines
    ...offer("latest", posts[0]),
  ]
}
