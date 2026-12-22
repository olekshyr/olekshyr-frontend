import { describe, expect, it } from "vitest"

import { blogViewPath, isFiltered, parseBlogView } from "./blog-view"

const parse = (path: string) => parseBlogView(path.split("/"))

describe("parseBlogView", () => {
  it.each([
    ["page/2", { tag: null, oldest: false, page: 2 }],
    ["tag/java", { tag: "java", oldest: false, page: 1 }],
    ["sort/oldest", { tag: null, oldest: true, page: 1 }],
    ["tag/spring-boot/sort/oldest/page/12", { tag: "spring-boot", oldest: true, page: 12 }],
  ])("reads %s, and blogViewPath writes it back", (path, view) => {
    expect(parse(path)).toEqual(view)
    expect(blogViewPath(view)).toBe(`/blog/${path}`)
  })

  it.each([
    ["the default page", "page/1"],
    ["the default order", "sort/newest"],
    ["parts out of order", "page/2/tag/java"],
    ["a leading zero", "page/02"],
    ["a page that is not a number", "page/two"],
    ["a missing value", "tag"],
    ["a tag that is not a slug", "tag/Java"],
    ["anything left over", "page/2/extra"],
    ["an unknown part", "author/me"],
  ])("rejects %s", (_name, path) => {
    expect(parse(path)).toBeNull()
  })
})

it("counts tags and order as filters, but not pages", () => {
  expect(isFiltered({ tag: "java", oldest: false, page: 1 })).toBe(true)
  expect(isFiltered({ tag: null, oldest: true, page: 1 })).toBe(true)
  expect(isFiltered({ tag: null, oldest: false, page: 3 })).toBe(false)
})
