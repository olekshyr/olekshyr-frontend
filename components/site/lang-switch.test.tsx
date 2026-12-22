import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { LangSwitch } from "./lang-switch"

it("links to the same page in every language and marks the current one", () => {
  render(<LangSwitch lang="uk" path="/blog/page/2" />)

  const links = screen.getAllByRole("link")
  expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
    ["EN", "/blog/page/2"],
    ["UA", "/uk/blog/page/2"],
    ["JA", "/ja/blog/page/2"],
  ])
  expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "true", null])
})
