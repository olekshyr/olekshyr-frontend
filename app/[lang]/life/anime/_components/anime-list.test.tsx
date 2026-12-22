import { render, screen, within } from "@testing-library/react"
import { expect, it } from "vitest"

import type { AnimeEntry } from "@/lib/anime"
import {
  DEFAULT_ANIME_VIEW,
  selectAnime,
  type AnimeView,
} from "@/lib/anime-view"

import { AnimeList } from "./anime-list"

const entry = (title: string, over: Partial<AnimeEntry> = {}): AnimeEntry => ({
  id: title,
  title,
  kind: "anime",
  status: "completed",
  score: 8,
  seen: 12,
  total: 12,
  cover: null,
  url: null,
  ...over,
})

const FRIEREN = "https://myanimelist.net/anime/1"
const FEW = [
  entry("Frieren", { status: "watching", seen: 7, url: FRIEREN }),
  entry("Mushishi", { score: null }),
  entry("Ippo", { kind: "manga", status: "reading", seen: 40, total: null }),
]
const MANY = Array.from({ length: 50 }, (_, i) => entry(`Show ${i + 1}`))

const show = (over: Partial<AnimeView> = {}, entries = FEW) => {
  const view = { ...DEFAULT_ANIME_VIEW, ...over }
  render(
    <AnimeList
      lang="uk"
      view={view}
      entries={entries}
      selection={selectAnime(entries, view)}
      labels={{
        show: "show:",
        status: "status:",
        sort: "sort:",
        all: "all",
        kinds: { anime: "anime", manga: "manga" },
        statuses: {
          watching: "watching",
          reading: "reading",
          completed: "completed",
          on_hold: "on hold",
          dropped: "dropped",
        },
        sorts: {
          updated: "updated",
          score: "score",
          status: "status",
          progress: "progress",
        },
        progress: { anime: "ep {n}", manga: "ch {n}" },
        shown: "showing {from}-{to} of {m}",
        nothing: "nothing",
        pages: "Pages",
        previous: "previous",
        next: "next",
      }}
    />
  )
}

const chips = (group: string) =>
  within(screen.getByRole("group", { name: group }))
    .getAllByRole("link")
    .map((a) => [a.textContent, a.getAttribute("href")])

it("shows progress, score and a link on the cards", () => {
  show()
  const card = (title: string) =>
    within(screen.getByText(title).closest("li")!)
  expect(card("Frieren").getByText("ep 7/12")).toBeInTheDocument()
  expect(card("Frieren").getByText("8/10")).toBeInTheDocument()
  expect(card("Frieren").getByRole("link")).toHaveAttribute("href", FRIEREN)
  expect(card("Ippo").getByText("ch 40/?")).toBeInTheDocument()
  expect(card("Mushishi").getByText("-")).toBeInTheDocument()
  expect(card("Mushishi").queryByRole("link")).toBeNull()
})

it("keeps the rest of the view in every link, except the page", () => {
  show({ status: "completed", sort: "score" })
  expect(chips("show:")).toEqual([
    ["all", "/uk/life/anime/status/completed/sort/score"],
    ["anime", "/uk/life/anime/kind/anime/status/completed/sort/score"],
    // no completed manga: the status is dropped
    ["manga", "/uk/life/anime/kind/manga/sort/score"],
  ])
  expect(chips("status:")).toEqual([
    ["all", "/uk/life/anime/sort/score"],
    ["watching", "/uk/life/anime/status/watching/sort/score"],
    ["reading", "/uk/life/anime/status/reading/sort/score"],
    ["completed", "/uk/life/anime/status/completed/sort/score"],
  ])
  expect(chips("sort:")).toEqual([
    ["updated", "/uk/life/anime/status/completed"],
    ["score", "/uk/life/anime/status/completed/sort/score"],
    ["status", "/uk/life/anime/status/completed/sort/status"],
    ["progress", "/uk/life/anime/status/completed/sort/progress"],
  ])
})

it("marks the current filters and order", () => {
  show({ kind: "anime", sort: "progress" })
  const current = screen
    .getAllByRole("link")
    .filter((a) => a.getAttribute("aria-current") === "true")
  expect(current.map((a) => a.textContent)).toEqual([
    "anime",
    "all",
    "progress",
  ])
})

it("pages through the list, 48 at a time", () => {
  show({ page: 2 }, MANY)
  expect(screen.getAllByRole("listitem")).toHaveLength(2)
  expect(screen.getByText("showing 49-50 of 50")).toBeInTheDocument()
  expect(screen.getByRole("link", { name: "< previous" })).toHaveAttribute(
    "href",
    "/uk/life/anime"
  )
})

it("keeps filtered views out of search engines, not pages of the list", () => {
  show({}, MANY)
  expect(screen.getByRole("link", { name: "score" })).toHaveAttribute(
    "rel",
    "nofollow"
  )
  expect(screen.getByRole("link", { name: "2" })).not.toHaveAttribute("rel")
})

it("has no page links when everything fits", () => {
  show()
  expect(screen.getByText("showing 1-3 of 3")).toBeInTheDocument()
  expect(screen.queryByRole("navigation")).toBeNull()
})

it("says so when the list is empty", () => {
  show({}, [])
  expect(screen.getByText("nothing")).toBeInTheDocument()
})
