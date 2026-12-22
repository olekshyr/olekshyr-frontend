import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, it, vi } from "vitest"

import { NO_TABS, openFileOf, openTab } from "@/lib/editor-tabs"

import { OpenTabs } from "./open-tabs"
import { getTabs, resetTabs, setTabs } from "./open-tabs-store"

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => router }))

const LABELS = { openFiles: "Open files", closeTab: "Close {name}", searchTitle: "Search" }

const visited = (...paths: string[]) =>
  setTabs(
    paths.reduce(
      (state, path) => openTab(state, { file: openFileOf(path), path }),
      NO_TABS
    )
  )
const show = (path?: string, lost?: string) =>
  render(<OpenTabs lang="uk" path={path} lost={lost} labels={LABELS} />)
const strip = () => within(screen.getByRole("navigation", { name: "Open files" }))
const links = () =>
  strip()
    .queryAllByRole("link")
    .map((a) => [a.textContent, a.getAttribute("href")])

beforeEach(() => {
  resetTabs()
  router.push.mockClear()
})

it("adds the page next to the files opened before, linked in the locale", () => {
  visited("/", "/blog/page/2")
  show("/projects")
  expect(links()).toEqual([
    ["home.tsx", "/uk"],
    ["index.tsxblog", "/uk/blog/page/2"],
    ["index.tsxprojects", "/uk/projects"],
  ])
  expect(strip().getByRole("link", { current: "page" })).toHaveAttribute(
    "href",
    "/uk/projects"
  )
})

it("closes the open page and goes to its neighbour", async () => {
  visited("/", "/about")
  show("/about")
  await userEvent.click(screen.getByRole("button", { name: "Close about.md" }))
  expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk")
  expect(links()).toEqual([["home.tsx", "/uk"]])
})

it("closes another tab with the wheel button and stays on the page", () => {
  visited("/", "/about")
  show("/about")
  fireEvent(
    screen.getByRole("link", { name: "home.tsx" }),
    new MouseEvent("auxclick", { button: 1, bubbles: true, cancelable: true })
  )
  expect(router.push).not.toHaveBeenCalled()
  expect(links()).toEqual([["about.md", "/uk/about"]])
})

it("leaves a right click alone", () => {
  show("/about")
  fireEvent(
    screen.getByRole("link", { name: "about.md" }),
    new MouseEvent("auxclick", { button: 2, bubbles: true })
  )
  expect(links()).toHaveLength(1)
})

it("goes to the empty editor when the last tab closes", async () => {
  show("/about")
  await userEvent.click(screen.getByRole("button", { name: "Close about.md" }))
  expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/empty")
  expect(getTabs().closed).toEqual([{ file: "about.md", path: "/about" }])
})

it("shows a missing page as a tab that is not kept", async () => {
  visited("/about")
  show(undefined, "404")
  expect(strip().getByText("404")).toBeInTheDocument()
  expect(getTabs().tabs).toHaveLength(1)
  await userEvent.click(screen.getByRole("button", { name: "Close 404" }))
  expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/about")
})

it("shows nothing when no file is open", () => {
  show()
  expect(screen.queryByRole("navigation")).toBeNull()
})
