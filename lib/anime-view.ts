import {
  ANIME_KINDS,
  ANIME_STATUSES,
  type AnimeEntry,
  type AnimeKind,
  type AnimeStatus,
} from "@/lib/anime"

/** Each order has one direction, the useful one. `updated` is the default. */
export const ANIME_SORTS = ["updated", "score", "status", "progress"] as const
export type AnimeSort = (typeof ANIME_SORTS)[number]

/**
 * A view of the anime and manga list. Like the blog's (lib/blog-view.ts), each
 * view has exactly one URL, with its parts always in the same order:
 *
 *   /life/anime[/kind/{kind}][/status/{status}][/sort/{sort}][/page/{n}]
 *
 * Defaults are never written, so two URLs never show the same view.
 */
export type AnimeView = {
  kind: AnimeKind | null
  status: AnimeStatus | null
  sort: AnimeSort
  /** 1-based */
  page: number
}

export const ANIME_PAGE_SIZE = 48

export const DEFAULT_ANIME_VIEW: AnimeView = {
  kind: null,
  status: null,
  sort: "updated",
  page: 1,
}

const PAGE = /^[1-9][0-9]*$/

/** Words in URLs are separated by hyphens: `on_hold` is `on-hold`. */
const statusSegment = (status: AnimeStatus) => status.replace("_", "-")

/** Parses the segments after `/life/anime`; `null` for anything not canonical. */
export function parseAnimeView(segments: string[]): AnimeView | null {
  const view = { ...DEFAULT_ANIME_VIEW }
  let rest = segments

  if (rest[0] === "kind") {
    const kind = ANIME_KINDS.find((k) => k === rest[1])
    if (!kind) return null
    view.kind = kind
    rest = rest.slice(2)
  }
  if (rest[0] === "status") {
    const status = ANIME_STATUSES.find((s) => statusSegment(s) === rest[1])
    if (!status) return null
    view.status = status
    rest = rest.slice(2)
  }
  if (rest[0] === "sort") {
    const sort = ANIME_SORTS.find((s) => s === rest[1])
    if (!sort || sort === DEFAULT_ANIME_VIEW.sort) return null
    view.sort = sort
    rest = rest.slice(2)
  }
  if (rest[0] === "page") {
    if (!PAGE.test(rest[1] ?? "")) return null
    view.page = Number(rest[1])
    if (view.page < 2) return null
    rest = rest.slice(2)
  }

  return rest.length === 0 ? view : null
}

/** The locale-less path of a view. */
export function animeViewPath(view: AnimeView): string {
  return [
    "/life/anime",
    view.kind && `kind/${view.kind}`,
    view.status && `status/${statusSegment(view.status)}`,
    view.sort !== DEFAULT_ANIME_VIEW.sort && `sort/${view.sort}`,
    view.page > 1 && `page/${view.page}`,
  ]
    .filter(Boolean)
    .join("/")
}

/** Filtered or re-sorted views repeat entries the plain list already shows. */
export const isAnimeFiltered = (view: AnimeView) =>
  view.kind !== null ||
  view.status !== null ||
  view.sort !== DEFAULT_ANIME_VIEW.sort

/** The part seen, 0 to 1; null while the total is not known. */
const progress = ({ seen, total }: AnimeEntry) =>
  total ? Math.min(seen / total, 1) : null

/** Highest first, entries without a value last. */
const descending = (a: number | null, b: number | null) =>
  (b ?? -1) - (a ?? -1)

/** `updated` is the order the list comes in; it also breaks every tie. */
const COMPARE: Record<
  AnimeSort,
  ((a: AnimeEntry, b: AnimeEntry) => number) | null
> = {
  updated: null,
  score: (a, b) => descending(a.score, b.score),
  status: (a, b) =>
    ANIME_STATUSES.indexOf(a.status) - ANIME_STATUSES.indexOf(b.status),
  progress: (a, b) => {
    const [x, y] = [progress(a), progress(b)]
    // without a total, more seen comes first
    return x === null && y === null ? b.seen - a.seen : descending(x, y)
  },
}

export type AnimeSelection = {
  /** the entries on this page */
  rows: AnimeEntry[]
  /** entries on all pages of the view */
  count: number
  totalPages: number
  /** the kinds and statuses worth offering: each leads to a view with entries */
  kinds: AnimeKind[]
  statuses: AnimeStatus[]
}

/** Applies a view to the whole list, which is most recently updated first. */
export function selectAnime(
  entries: AnimeEntry[],
  view: AnimeView
): AnimeSelection {
  const ofKind = entries.filter(
    (entry) => view.kind === null || entry.kind === view.kind
  )
  const matching = ofKind.filter(
    (entry) => view.status === null || entry.status === view.status
  )
  const compare = COMPARE[view.sort]
  const sorted = compare ? matching.toSorted(compare) : matching
  const start = (view.page - 1) * ANIME_PAGE_SIZE

  return {
    rows: sorted.slice(start, start + ANIME_PAGE_SIZE),
    count: sorted.length,
    totalPages: Math.ceil(sorted.length / ANIME_PAGE_SIZE),
    kinds: ANIME_KINDS.filter((k) => entries.some((e) => e.kind === k)),
    statuses: ANIME_STATUSES.filter((s) => ofKind.some((e) => e.status === s)),
  }
}

/**
 * The view after choosing a kind. A status that kind does not have (manga is
 * never "watching") is dropped, so the link never leads to an empty view.
 */
export function withKind(
  entries: AnimeEntry[],
  view: AnimeView,
  kind: AnimeKind | null
): AnimeView {
  const keepsStatus = entries.some(
    (e) => (kind === null || e.kind === kind) && e.status === view.status
  )
  return { ...view, kind, status: keepsStatus ? view.status : null, page: 1 }
}
