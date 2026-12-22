import { describe, expect, it } from "vitest"

import {
  EMPTY_PATH,
  NO_TABS,
  closeCurrent,
  closeTab,
  dropTab,
  folderOf,
  openFileOf,
  openTab,
  parseTabs,
  showEmpty,
  type TabsState,
} from "./editor-tabs"

const visit = (state: TabsState, ...paths: string[]) =>
  paths.reduce(
    (now, path) => openTab(now, { file: openFileOf(path), path }),
    state
  )
const files = (state: TabsState) => state.tabs.map((tab) => tab.file)

it.each([
  ["/", "home.tsx"],
  ["/blog", "blog/index.tsx"],
  ["/blog/page/2", "blog/index.tsx"],
  ["/blog/tag/java/sort/oldest", "blog/index.tsx"],
  ["/blog/hello-world", "blog/hello-world.md"],
  ["/projects", "projects/index.tsx"],
  ["/projects/jp-dict", "projects/jp-dict.md"],
  ["/life/anime/kind/manga", "life/anime.md"],
  ["/about", "about.md"],
])("%s shows %s", (path, file) => {
  expect(openFileOf(path)).toBe(file)
})

describe("opening", () => {
  it("puts a new tab right of the active one", () => {
    const state = visit(NO_TABS, "/", "/blog", "/about", "/blog", "/resume")
    expect(files(state)).toEqual([
      "home.tsx",
      "blog/index.tsx",
      "resume.md",
      "about.md",
    ])
    expect(state.active).toBe("resume.md")
  })

  it("keeps one tab per file, with the view last seen", () => {
    const state = visit(NO_TABS, "/blog", "/about", "/blog/page/2")
    expect(state.tabs).toEqual([
      { file: "blog/index.tsx", path: "/blog/page/2" },
      { file: "about.md", path: "/about" },
    ])
  })
})

describe("closing", () => {
  const open = visit(NO_TABS, "/", "/about", "/resume")

  it("goes from the active tab to its right neighbour, then to the left", () => {
    const middle = visit(open, "/about")
    expect(closeTab(middle, "about.md").goTo).toBe("/resume")
    expect(closeTab(open, "resume.md").goTo).toBe("/about")
  })

  it("stays on the page when another tab closes", () => {
    const { state, goTo } = closeTab(open, "home.tsx")
    expect(goTo).toBeNull()
    expect(state.active).toBe("resume.md")
  })

  it("goes to the empty editor after the last tab", () => {
    const { state, goTo } = closeCurrent(visit(NO_TABS, "/about"))
    expect(goTo).toBe(EMPTY_PATH)
    expect(state.tabs).toEqual([])
    expect(state.closed).toEqual([{ file: "about.md", path: "/about" }])
  })

  it("does not list a reopened file as closed", () => {
    const { state } = closeTab(open, "about.md")
    expect(visit(state, "/about").closed).toEqual([])
  })

  it("does nothing on the empty editor, even with tabs left", () => {
    expect(closeCurrent(showEmpty(open)).goTo).toBeNull()
  })
})

describe("a page that does not exist", () => {
  const open = visit(NO_TABS, "/about", "/blog/gone")

  it("loses its tab and cannot be reopened", () => {
    const state = dropTab(open, "blog/gone.md")
    expect(files(state)).toEqual(["about.md"])
    expect(state.closed).toEqual([])
  })

  it("leads back to the tab that was open when closed", () => {
    expect(closeCurrent(dropTab(open, "blog/gone.md")).goTo).toBe("/about")
    expect(closeCurrent(dropTab(NO_TABS, "x.md")).goTo).toBe(EMPTY_PATH)
  })
})

it("names the folder only for files that share a name", () => {
  const { tabs } = visit(NO_TABS, "/blog", "/projects", "/about")
  expect(tabs.map(({ file }) => folderOf(file, tabs))).toEqual([
    "blog",
    "projects",
    "",
  ])
})

describe("stored tabs", () => {
  it("come back as they were", () => {
    const state = visit(NO_TABS, "/", "/blog/page/2", "/about")
    expect(parseTabs(JSON.stringify(state))).toEqual(state)
  })

  it.each([null, "", "{", "[]", '{"tabs":5}', "null"])("ignores %s", (json) => {
    expect(parseTabs(json)).toEqual(NO_TABS)
  })

  it("leaves out entries that are not tabs of this site", () => {
    const tabs = [
      { file: "about.md", path: "/about" },
      { file: "about.md", path: "//evil.test" },
      { file: "about.md", path: "javascript:alert(1)" },
      { file: "other.md", path: "/about" },
      null,
    ]
    expect(parseTabs(JSON.stringify({ tabs, active: "x.md" }))).toEqual({
      ...NO_TABS,
      tabs: [tabs[0]],
    })
  })
})
