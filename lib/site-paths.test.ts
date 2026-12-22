import { describe, expect, it } from "vitest"

import { closestPath, fileOf, missingFileOf } from "./site-paths"

it.each([
  ["/", "~/home.tsx"],
  ["/blog", "~/blog/"],
  ["/projects", "~/projects/"],
  ["/blog/hello", "~/blog/hello.md"],
])("fileOf(%s) is %s", (path, file) => {
  expect(fileOf(path)).toBe(file)
})

it.each([
  ["/blgo/", "~/blgo.md"],
  ["/old/page.html", "~/old/page.html"],
])("missingFileOf(%s) is %s", (path, file) => {
  expect(missingFileOf(path)).toBe(file)
})

describe("closestPath", () => {
  const pages = ["/", "/blog", "/projects", "/resume", "/contact"]

  it.each([
    ["/blgo", "/blog"],
    ["/Resume/", "/resume"],
    ["/project", "/projects"],
  ])("suggests a page for %s", (typed, page) => {
    expect(closestPath(typed, pages)).toBe(page)
  })

  it("suggests nothing when no page is near", () => {
    expect(closestPath("/wp-admin/setup-config", pages)).toBeNull()
  })
})
