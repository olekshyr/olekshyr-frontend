import { describe, expect, it } from "vitest"

import {
  addressOf,
  completionOf,
  searchEntries,
  type StartEntry,
} from "./start-search"

const ENTRIES: StartEntry[] = [
  { path: "/", file: "home.tsx", label: "Home", icon: "home" },
  { path: "/blog", file: "blog/index.tsx", label: "Blog", icon: "blog" },
  { path: "/about", file: "about.md", label: "Про мене", icon: "about" },
  {
    path: "/projects/jp-dict",
    file: "projects/jp-dict.md",
    label: "jp-dict",
    icon: "project",
  },
  {
    path: "/blog/real-database",
    file: "blog/real-database.md",
    label: "Testing against a real database",
    icon: "post",
    tags: ["Java"],
  },
  {
    path: "/blog/records",
    file: "blog/records.md",
    label: "Records in practice",
    icon: "post",
    tags: ["Java", "Site"],
  },
  {
    path: "/blog/kanji",
    file: "blog/kanji.md",
    label: "間隔反復で漢字を読む",
    icon: "post",
    tags: ["日本語"],
  },
]
const paths = (query: string) =>
  searchEntries(ENTRIES, query).map(({ entry }) => entry.path)

describe("search", () => {
  it("puts a name that starts with the text first", () => {
    expect(paths("re").slice(0, 2)).toEqual([
      "/blog/records",
      "/blog/real-database",
    ])
  })

  it("finds names in any language, ignoring case", () => {
    expect(paths("ПРО")).toEqual(["/about"])
    expect(paths("漢字")).toEqual(["/blog/kanji"])
  })

  it("finds files by name and by abbreviation", () => {
    expect(paths("about.md")).toEqual(["/about"])
    expect(paths("jpd")).toEqual(["/projects/jp-dict"])
  })

  it("finds posts by tag and says which", () => {
    const matches = searchEntries(ENTRIES, "#java")
    expect(matches.map(({ entry }) => entry.path)).toEqual([
      "/blog/real-database",
      "/blog/records",
    ])
    expect(matches[0].tags).toEqual(["Java"])
  })

  it("needs every word to match", () => {
    expect(paths("java records")).toEqual(["/blog/records"])
    expect(paths("java kanji")).toEqual([])
  })

  it("marks the matched letters of the name", () => {
    expect(searchEntries(ENTRIES, "real")[0].marks).toEqual([18, 19, 20, 21])
  })

  it.each([
    "/about",
    "olekshyr.dev/about",
    "https://olekshyr.dev/uk/about/?a=1#top",
  ])("opens the address %s", (query) => {
    expect(paths(query)).toEqual(["/about"])
  })
})

it("tells addresses of this site from other text", () => {
  expect(addressOf("https://olekshyr.dev")).toBe("/")
  expect(addressOf("/ja/blog/page/2")).toBe("/blog/page/2")
  expect(addressOf("about")).toBeNull()
  expect(addressOf("https://olekshyr.dev.example.com/about")).toBeNull()
})

it("completes a name only from its beginning", () => {
  expect(completionOf("re", "Records")).toBe("cords")
  expect(completionOf("cords", "Records")).toBe("")
  expect(completionOf("", "Records")).toBe("")
})
