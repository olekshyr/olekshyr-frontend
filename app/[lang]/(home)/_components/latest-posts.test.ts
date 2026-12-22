import { describe, expect, it } from "vitest"

import type { PostSummary } from "@/lib/api"

import { LATEST_POSTS, latestPostRows } from "./latest-posts"

const post = (n: number, tags: PostSummary["tags"] = []): PostSummary => ({
  slug: `post-${n}`,
  title: `Post ${n}`,
  excerpt: `Excerpt ${n}`,
  tags,
  publishedAt: `2026-0${n}-15T10:00:00Z`,
  readTimeMinutes: 4,
})

describe("latestPostRows", () => {
  it("keeps the first posts, in order, linked to their pages", () => {
    const rows = latestPostRows([1, 2, 3, 4, 5].map((n) => post(n)))
    expect(rows).toHaveLength(LATEST_POSTS)
    expect(rows.map((row) => row.href)).toEqual([
      "/blog/post-1",
      "/blog/post-2",
      "/blog/post-3",
    ])
  })

  it("shows the date without the time and the first tag", () => {
    const [row] = latestPostRows([
      post(2, [
        { slug: "java", name: "Java", color: null },
        { slug: "spring", name: "Spring", color: null },
      ]),
    ])
    expect(row).toMatchObject({
      date: "2026-02-15",
      title: "Post 2",
      excerpt: "Excerpt 2",
      tag: "#java",
    })
  })

  it("leaves the tag empty for a post without tags", () => {
    expect(latestPostRows([post(1)])[0]).toMatchObject({ tag: "" })
  })

  it("returns no rows when there are no posts", () => {
    expect(latestPostRows([])).toEqual([])
  })
})
