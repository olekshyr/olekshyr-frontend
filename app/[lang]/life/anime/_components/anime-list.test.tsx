import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import type { AnimeEntry } from "@/lib/anime"

import { AnimeList } from "./anime-list"

const entry = (over: Partial<AnimeEntry> & { title: string }): AnimeEntry => ({
  id: over.title,
  kind: "anime",
  status: "completed",
  score: 8,
  cover: null,
  url: null,
  ...over,
})

const ENTRIES = [
  entry({ title: "Frieren", url: "https://myanimelist.net/anime/1" }),
  entry({ title: "Mushishi", status: "dropped", score: null }),
  entry({ title: "Vagabond", kind: "manga" }),
]

const show = () => {
  render(
    <AnimeList
      entries={ENTRIES}
      labels={{
        show: "show:",
        status: "status:",
        all: "all",
        kinds: { anime: "anime", manga: "manga" },
        statuses: {
          watching: "watching",
          reading: "reading",
          completed: "completed",
          on_hold: "on hold",
          dropped: "dropped",
        },
        shown: "{n} of {m} shown",
        nothing: "nothing",
      }}
    />
  )
  const chip = (group: string, name: string) =>
    within(screen.getByRole("group", { name: group })).getByRole("button", { name })
  return { chip, user: userEvent.setup() }
}

it("filters by kind and status together", async () => {
  const { chip, user } = show()
  expect(screen.getByText("3 of 3 shown")).toBeInTheDocument()

  await user.click(chip("show:", "anime"))
  expect(screen.queryByText("Vagabond")).toBeNull()
  expect(screen.getByText("2 of 3 shown")).toBeInTheDocument()

  await user.click(chip("status:", "completed"))
  expect(screen.getAllByRole("listitem")).toHaveLength(1)
  expect(screen.getByText("Frieren")).toBeInTheDocument()
})

it("says so when nothing matches", async () => {
  const { chip, user } = show()
  await user.click(chip("show:", "manga"))
  await user.click(chip("status:", "dropped"))
  expect(screen.queryAllByRole("listitem")).toHaveLength(0)
  expect(screen.getByText("nothing")).toBeInTheDocument()
})

it("offers only the statuses the list has", () => {
  show()
  const group = within(screen.getByRole("group", { name: "status:" }))
  expect(group.getAllByRole("button").map((b) => b.textContent)).toEqual([
    "all",
    "completed",
    "dropped",
  ])
})

it("shows a dash for no score, and links cards that have a page", () => {
  show()
  const link = screen.getByRole("link", { name: /Frieren/ })
  expect(link).toHaveAttribute("href", "https://myanimelist.net/anime/1")
  expect(link).toHaveTextContent("8/10")
  const unscored = screen.getByText("Mushishi").closest("li")!
  expect(within(unscored).getByText("-")).toBeInTheDocument()
  expect(within(unscored).queryByRole("link")).toBeNull()
})
