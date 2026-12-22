import { describe, expect, it } from "vitest"

import type { HomeRow } from "./home-section"
import { homeLines } from "./home-lines"

const rows = (n: number): HomeRow[] =>
  Array.from({ length: n }, (_, i) => ({
    href: `/blog/post-${i}`,
    date: "2026-01-01",
    title: `Post ${i}`,
    excerpt: "",
    tag: "",
  }))

describe("homeLines", () => {
  it("numbers posts, projects and footer without gaps", () => {
    // tag line, 3 rows, "all" link: 5 lines per section
    expect(homeLines(rows(3), rows(3))).toEqual({
      posts: 11,
      projects: 16,
      footer: 21,
    })
  })

  it("counts the posts there are when fewer than the limit", () => {
    expect(homeLines(rows(1), rows(3))).toMatchObject({ projects: 14 })
  })

  it("leaves the posts section out when there are no posts", () => {
    expect(homeLines([], rows(3))).toEqual({
      posts: null,
      projects: 11,
      footer: 16,
    })
  })
})
