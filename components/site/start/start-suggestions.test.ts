import { describe, expect, it } from "vitest"

import {
  NO_TABS,
  closeTab,
  openFileOf,
  openTab,
  showEmpty,
} from "@/lib/editor-tabs"
import type { StartEntry } from "@/lib/start-search"

import { siteEntries } from "./start-entries"
import { suggest, suggestLines, suggestPages } from "./start-suggestions"

const PAGES = siteEntries("en")
const POSTS: StartEntry[] = ["newest", "older"].map((slug) => ({
  path: `/blog/${slug}`,
  file: `blog/${slug}.md`,
  label: slug,
  icon: "post",
}))
const visit = (...paths: string[]) =>
  paths.reduce(
    (state, path) => openTab(state, { file: openFileOf(path), path }),
    NO_TABS
  )
const offered = (...args: Parameters<typeof suggest>) =>
  suggest(...args).map(({ kind, entry }) => `${kind} ${entry.path}`)

describe("before typing", () => {
  it("offers the latest post and the main pages to a new visitor", () => {
    expect(offered("", PAGES, POSTS, showEmpty(NO_TABS))).toEqual([
      "latest /blog/newest",
      "page /",
      "page /projects",
      "page /about",
      "page /blog",
    ])
  })

  it("starts with the last closed tab, then open tabs by last use", () => {
    const { state } = closeTab(
      visit("/contact", "/blog/page/2", "/resume", "/about"),
      "contact.md"
    )
    expect(offered("", PAGES, POSTS, state)).toEqual([
      "reopen /contact",
      "tab /resume",
      "tab /blog/page/2",
      "latest /blog/newest",
      "page /",
    ])
  })

  it("never offers the open file, nor anything twice", () => {
    const list = offered("", PAGES, POSTS, visit("/", "/blog/newest", "/about"))
    expect(list).toEqual([
      "tab /blog/newest",
      "tab /",
      "page /projects",
      "page /blog",
    ])
  })

  it("names a tab it knows nothing about by its file", () => {
    const state = visit("/blog/only-in-japanese", "/about")
    expect(suggest("", PAGES, [], state)[0].entry.label).toBe(
      "only-in-japanese.md"
    )
  })
})

it("lists at most six matches, pages and posts together", () => {
  expect(offered("blog", PAGES, POSTS, NO_TABS)).toEqual([
    "match /blog",
    "match /blog/newest",
    "match /blog/older",
  ])
  expect(suggest("e", PAGES, POSTS, NO_TABS)).toHaveLength(6)
})

it("offers the last closed tab and the main pages in the path design", () => {
  const { state } = closeTab(visit("/resume", "/about"), "resume.md")
  expect(
    suggestPages("", PAGES, POSTS, state).map(
      ({ kind, entry }) => `${kind} ${entry.path}`
    )
  ).toEqual(["reopen /resume", "page /blog", "page /projects", "page /"])
})

describe("in the terminal design", () => {
  const lines = (...args: Parameters<typeof suggestLines>) =>
    suggestLines(...args).map(({ kind, entry }) => `${kind} ${entry.path}`)

  it("adds the latest post without moving the other lines", () => {
    const before = lines("", PAGES, [], NO_TABS)
    expect(lines("", PAGES, POSTS, NO_TABS)).toEqual([
      ...before,
      "latest /blog/newest",
    ])
  })

  it("does not offer the latest post twice, or while it is open", () => {
    const open = visit("/about", "/blog/newest")
    expect(lines("", PAGES, POSTS, open)).not.toContain("latest /blog/newest")
    const { state } = closeTab(open, "blog/newest.md")
    const closed = lines("", PAGES, POSTS, state)
    expect(closed).toContain("reopen /blog/newest")
    expect(closed).not.toContain("latest /blog/newest")
  })
})
