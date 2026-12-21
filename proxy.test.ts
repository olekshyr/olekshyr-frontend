import { NextRequest } from "next/server"
import { expect, it } from "vitest"

import { proxy } from "./proxy"

const visit = (path: string) =>
  proxy(new NextRequest(new URL(path, "https://olekshyr.dev")))

it.each([
  ["/", "/en"],
  ["/blog", "/en/blog"],
])("serves %s from %s without changing the URL", (path, page) => {
  const rewrite = visit(path)?.headers.get("x-middleware-rewrite")
  expect(new URL(rewrite!).pathname).toBe(page)
})

it.each([
  ["/en", "/"],
  ["/en/blog?x=1", "/blog?x=1"],
])("redirects %s to %s for good", (path, target) => {
  const response = visit(path)
  expect(response?.status).toBe(308)
  expect(response?.headers.get("location")).toBe(`https://olekshyr.dev${target}`)
})

it("leaves the other languages alone", () => {
  expect(visit("/uk/blog")).toBeUndefined()
})
