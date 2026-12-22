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
import { suggest } from "./start-suggestions"

const PAGES = siteEntries("en")
const POSTS: StartEntry[] = ["newest", "older"].map((slug) => ({
  path: `/blog/${slug}`,
  file: `blog/${slug}.md`,
  label: slug,
}))
const visit = (...paths: string[]) =>
  paths.reduce(
    (state, path) => openTab(state, { file: openFileOf(path), path }),
    NO_TABS
  )
const offered = (...args: Parameters<typeof suggest>) =>
  suggest(...args).map(({ kind, entry }) => `${kind} ${entry.path}`)

describe("before typing", () => {
  it("offers the main pages and then the latest post to a new visitor", () => {
    expect(offered("", PAGES, POSTS, showEmpty(NO_TABS))).toEqual([
      "page /blog",
      "page /projects",
      "page /resume",
      "page /about",
      "latest /blog/newest",
    ])
  })

  it("starts with the last closed tab and leaves out the open file", () => {
    const { state } = closeTab(visit("/resume", "/about"), "resume.md")
    expect(offered("", PAGES, POSTS, state)).toEqual([
      "reopen /resume",
      "page /blog",
      "page /projects",
      "page /",
      "latest /blog/newest",
    ])
  })

  it("keeps the other lines in place when the posts arrive", () => {
    const before = offered("", PAGES, [], NO_TABS)
    expect(offered("", PAGES, POSTS, NO_TABS).slice(0, -1)).toEqual(before)
  })

  it("does not offer the latest post twice, or while it is open", () => {
    const open = visit("/about", "/blog/newest")
    expect(offered("", PAGES, POSTS, open)).not.toContain("latest /blog/newest")
    const { state } = closeTab(open, "blog/newest.md")
    const closed = offered("", PAGES, POSTS, state)
    expect(closed).toContain("reopen /blog/newest")
    expect(closed).not.toContain("latest /blog/newest")
  })

  it("names a tab it knows nothing about by its file", () => {
    const { state } = closeTab(
      visit("/about", "/blog/only-in-japanese"),
      "blog/only-in-japanese.md"
    )
    expect(suggest("", PAGES, [], state)[0].entry.label).toBe(
      "only-in-japanese.md"
    )
  })
})

it("lists at most five matches, pages and posts together", () => {
  expect(offered("blog", PAGES, POSTS, NO_TABS)).toEqual([
    "match /blog",
    "match /blog/newest",
    "match /blog/older",
  ])
  expect(suggest("e", PAGES, POSTS, NO_TABS)).toHaveLength(5)
})
