import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { NO_TABS, openFileOf, openTab } from "@/lib/editor-tabs"
import type { StartEntry } from "@/lib/start-search"

import { getTabs, resetTabs, setTabs } from "../open-tabs-store"
import { StartButton } from "./start-button"
import { siteEntries } from "./start-entries"
import { StartHost } from "./start-host"
import { startLabels } from "./start-labels"
import { getLook, setLook } from "./start-look-store"
import { resetPosts } from "./start-posts-store"
import { setStartOpen } from "./start-store"

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => router }))

const POSTS: StartEntry[] = [
  {
    path: "/blog/records",
    file: "blog/records.md",
    label: "Records in practice",
    icon: "post",
    date: "2026-10-28",
    tags: ["Java"],
  },
]
const api = vi.fn()

beforeEach(() => {
  resetTabs()
  resetPosts()
  setStartOpen(false)
  setLook("glass")
  router.push.mockClear()
  api.mockReset().mockImplementation(async () => Response.json(POSTS))
  vi.stubGlobal("fetch", api)
  render(
    <>
      <StartButton lang="uk">search</StartButton>
      <StartHost
        lang="uk"
        pages={siteEntries("uk")}
        labels={{ ...startLabels("en"), title: "Search", close: "close" }}
      />
    </>
  )
})

const press = (key: string, more: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.body, {
    key,
    code: `Key${key.toUpperCase()}`,
    ...more,
  })
const open = async () => {
  await userEvent.click(screen.getByRole("button", { name: "search" }))
  return screen.getByRole("combobox")
}
const options = () => screen.getAllByRole("option")

it("opens with Ctrl+P, in any keyboard layout, instead of printing", () => {
  // `fireEvent` returns false when the default action was prevented
  expect(press("p", { ctrlKey: true })).toBe(false)
  expect(screen.getByRole("dialog", { name: "Search" })).toBeInTheDocument()
  expect(screen.getByRole("combobox")).toHaveFocus()

  press("p", { ctrlKey: true })
  expect(screen.queryByRole("dialog")).toBeNull()
  press("з", { ctrlKey: true, code: "KeyP" })
  expect(screen.getByRole("dialog")).toBeInTheDocument()
})

it("goes to the best match on Enter", async () => {
  const field = await open()
  await userEvent.type(field, "records")
  await waitFor(() => expect(options()[0]).toHaveTextContent("Records"))
  expect(options()[0]).toHaveAttribute("aria-selected", "true")
  expect(screen.getByText("/uk/blog/records")).toBeInTheDocument()

  await userEvent.keyboard("{Enter}")
  expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/blog/records")
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("goes nowhere on Enter until something is chosen", async () => {
  await open()
  await userEvent.keyboard("{Enter}")
  expect(router.push).not.toHaveBeenCalled()
  await userEvent.keyboard("{ArrowDown}{ArrowUp}")
  expect(options().at(-1)).toHaveAttribute("aria-selected", "true")
})

it("completes a name with Tab", async () => {
  const field = await open()
  await userEvent.type(field, "jp")
  await userEvent.keyboard("{Tab}")
  expect(field).toHaveValue("jp-dict")
  expect(field).toHaveFocus()
})

it("clears the field on Escape, then closes and gives the focus back", async () => {
  const field = await open()
  await userEvent.type(field, "zzz")
  expect(screen.getByRole("status")).toHaveTextContent(
    "Nothing here matches zzz"
  )
  await userEvent.keyboard("{Escape}")
  expect(field).toHaveValue("")
  await userEvent.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.getByRole("button", { name: "search" })).toHaveFocus()
})

it("ignores Enter that ends a word in an input method", async () => {
  const field = await open()
  await userEvent.type(field, "records")
  fireEvent.keyDown(field, { key: "Enter", isComposing: true })
  expect(router.push).not.toHaveBeenCalled()
})

it("still opens pages when the posts cannot be loaded, and says so", async () => {
  api.mockImplementation(async () => new Response(null, { status: 500 }))
  await open()
  expect(await screen.findByText("Posts could not be loaded.")).toBeInTheDocument()
  expect(options().length).toBeGreaterThan(0)
})

it("closes a tab with Alt+W and reopens it with Alt+T", () => {
  setTabs(
    ["/", "/about"].reduce(
      (state, path) => openTab(state, { file: openFileOf(path), path }),
      NO_TABS
    )
  )
  press("w", { altKey: true })
  expect(getTabs().tabs.map((tab) => tab.file)).toEqual(["home.tsx"])
  expect(router.push).toHaveBeenLastCalledWith("/uk")
  press("t", { altKey: true })
  expect(router.push).toHaveBeenLastCalledWith("/uk/about")
})

it("opens the latest post with Alt+L", async () => {
  press("l", { altKey: true })
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/blog/records")
  )
})

it("leaves AltGr, which types letters, alone", () => {
  expect(press("w", { altKey: true, ctrlKey: true })).toBe(true)
  expect(press("w")).toBe(true)
  expect(router.push).not.toHaveBeenCalled()
})

it("switches the design, keeping the text and the field in use", async () => {
  await userEvent.type(await open(), "records")
  expect(screen.getByRole("button", { name: "glass" })).toBePressed()

  await userEvent.click(screen.getByRole("button", { name: "rounded" }))
  expect(screen.getByRole("button", { name: "rounded" })).toBePressed()
  expect(screen.getByRole("combobox")).toHaveValue("records")
  expect(screen.getByRole("combobox")).toHaveFocus()
  expect(localStorage.getItem("start-look")).toBe("path")
})

describe("in the path design", () => {
  beforeEach(() => act(() => setLook("path")))

  it("shows the address of each file and opens it", async () => {
    await userEvent.type(await open(), "records")
    await waitFor(() =>
      expect(options()[0]).toHaveTextContent("Records in practice~/blog/records.md")
    )
    await userEvent.keyboard("{Enter}")
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/blog/records")
  })

  it("offers to start over when nothing matches", async () => {
    const field = await open()
    await userEvent.type(field, "zzz")
    await userEvent.click(
      screen.getByRole("button", { name: "Clear and start over" })
    )
    expect(field).toHaveValue("")
    expect(field).toHaveFocus()
    expect(options()).toHaveLength(4)
  })

  it("leaves Ctrl+P to printing on the resume, but not Ctrl+K", () => {
    setTabs(openTab(NO_TABS, { file: "resume.md", path: "/resume" }))
    expect(press("p", { ctrlKey: true })).toBe(true)
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(press("k", { ctrlKey: true })).toBe(false)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(getLook()).toBe("path")
  })
})

describe("in the terminal design", () => {
  beforeEach(() => act(() => setLook("terminal")))

  it("points at the first line, which Enter opens", async () => {
    await open()
    expect(options()[0]).toHaveAttribute("aria-selected", "true")
    await userEvent.keyboard("{ArrowDown}{Enter}")
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/uk/projects")
  })

  it("completes a name with Tab", async () => {
    const field = await open()
    await userEvent.type(field, "jp")
    await userEvent.keyboard("{Tab}")
    expect(field).toHaveValue("jp-dict")
  })

  it("says what it did not find", async () => {
    await userEvent.type(await open(), "zzz")
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nothing here matches zzz"
    )
    await userEvent.keyboard("{Enter}")
    expect(router.push).not.toHaveBeenCalled()
  })
})
