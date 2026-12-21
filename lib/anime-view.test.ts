import { describe, expect, it } from "vitest"

import type { AnimeEntry } from "./anime"
import {
  ANIME_PAGE_SIZE,
  DEFAULT_ANIME_VIEW,
  animeViewPath,
  isAnimeFiltered,
  parseAnimeView,
  selectAnime,
  withKind,
  type AnimeView,
} from "./anime-view"

const view = (over: Partial<AnimeView> = {}): AnimeView => ({
  ...DEFAULT_ANIME_VIEW,
  ...over,
})
const entry = (title: string, over: Partial<AnimeEntry> = {}): AnimeEntry => ({
  id: title,
  title,
  kind: "anime",
  status: "completed",
  score: null,
  seen: 12,
  total: 12,
  cover: null,
  url: null,
  ...over,
})

describe("parseAnimeView", () => {
  const valid: [string, AnimeView][] = [
    ["page/2", view({ page: 2 })],
    ["kind/manga", view({ kind: "manga" })],
    ["status/on-hold", view({ status: "on_hold" })],
    ["sort/score", view({ sort: "score" })],
    [
      "kind/anime/status/completed/sort/progress/page/3",
      { kind: "anime", status: "completed", sort: "progress", page: 3 },
    ],
  ]
  it.each(valid)("reads %s, and animeViewPath writes it back", (path, expected) => {
    expect(parseAnimeView(path.split("/"))).toEqual(expected)
    expect(animeViewPath(expected)).toBe(`/life/anime/${path}`)
  })

  it.each([
    ["the default order", "sort/updated"],
    ["the default page", "page/1"],
    ["parts out of order", "status/completed/kind/anime"],
    ["a repeated part", "kind/anime/kind/manga"],
    ["the status as the API spells it", "status/on_hold"],
    ["planned titles, which are not on the page", "status/plan-to-watch"],
    ["an unknown kind", "kind/novel"],
    ["a missing value", "sort"],
    ["a bad page", "page/02"],
    ["anything left over", "page/2/extra"],
  ])("rejects %s", (_name, path) => {
    expect(parseAnimeView(path.split("/"))).toBeNull()
  })
})

it("counts filters and orders as filtered, but not pages", () => {
  expect(isAnimeFiltered(view({ page: 2 }))).toBe(false)
  expect(isAnimeFiltered(view({ kind: "anime" }))).toBe(true)
  expect(isAnimeFiltered(view({ status: "dropped" }))).toBe(true)
  expect(isAnimeFiltered(view({ sort: "status" }))).toBe(true)
})

describe("selectAnime", () => {
  const titles = (entries: AnimeEntry[], over: Partial<AnimeView>) =>
    selectAnime(entries, view(over)).rows.map((row) => row.title)

  it("keeps the order of the list by default", () => {
    expect(titles([entry("b"), entry("a")], {})).toEqual(["b", "a"])
  })

  it("sorts by score, best first, unscored last, ties as listed", () => {
    const list = [
      entry("none"),
      entry("8 first", { score: 8 }),
      entry("10", { score: 10 }),
      entry("8 second", { score: 8 }),
    ]
    expect(titles(list, { sort: "score" })).toEqual([
      "10",
      "8 first",
      "8 second",
      "none",
    ])
  })

  it("sorts by status in the order of the filter", () => {
    const list = [
      entry("dropped", { status: "dropped" }),
      entry("completed"),
      entry("on hold", { status: "on_hold" }),
      entry("reading", { status: "reading", kind: "manga" }),
      entry("watching", { status: "watching" }),
    ]
    expect(titles(list, { sort: "status" })).toEqual([
      "watching",
      "reading",
      "completed",
      "on hold",
      "dropped",
    ])
  })

  it("sorts by the part seen, with unknown totals last by count", () => {
    const list = [
      entry("40 of ?", { seen: 40, total: null }),
      entry("99 of ?", { seen: 99, total: null }),
      entry("nothing seen", { seen: 0, total: 12 }),
      entry("half", { seen: 50, total: 100 }),
      entry("all", { seen: 3, total: 3 }),
    ]
    expect(titles(list, { sort: "progress" })).toEqual([
      "all",
      "half",
      "nothing seen",
      "99 of ?",
      "40 of ?",
    ])
  })

  it("does not reorder the list it was given", () => {
    const list = [entry("a", { score: 1 }), entry("b", { score: 2 })]
    selectAnime(list, view({ sort: "score" }))
    expect(list.map((e) => e.title)).toEqual(["a", "b"])
  })

  it("cuts pages after filtering", () => {
    const list = Array.from({ length: ANIME_PAGE_SIZE + 2 }, (_, i) => [
      entry(`a${i}`),
      entry(`m${i}`, { kind: "manga" }),
    ]).flat()
    const page = selectAnime(list, view({ kind: "manga", page: 2 }))
    expect(page).toMatchObject({ count: 50, totalPages: 2 })
    expect(page.rows.map((row) => row.title)).toEqual(["m48", "m49"])
    expect(selectAnime(list, view({ kind: "manga", page: 3 })).rows).toEqual([])
  })

  it("offers only the kinds and statuses that lead somewhere", () => {
    const list = [
      entry("a", { status: "watching" }),
      entry("m", { kind: "manga", status: "reading" }),
    ]
    expect(selectAnime(list, view()).statuses).toEqual(["watching", "reading"])
    expect(selectAnime(list, view({ kind: "manga" })).statuses).toEqual([
      "reading",
    ])
    expect(selectAnime([list[0]], view()).kinds).toEqual(["anime"])
  })
})

describe("withKind", () => {
  const list = [
    entry("a", { status: "watching" }),
    entry("b"),
    entry("m", { kind: "manga" }),
  ]

  it("goes to page 1 and keeps a status the kind has", () => {
    const from = view({ status: "completed", sort: "score", page: 2 })
    expect(withKind(list, from, "manga")).toEqual(
      view({ kind: "manga", status: "completed", sort: "score" })
    )
  })

  it("drops a status the kind does not have", () => {
    expect(withKind(list, view({ status: "watching" }), "manga")).toEqual(
      view({ kind: "manga" })
    )
  })
})
