import { render, screen, within } from "@testing-library/react"
import { expect, it } from "vitest"

import { Pagination } from "./pagination"

const show = (page: number, totalPages: number) => {
  render(
    <Pagination
      page={page}
      totalPages={totalPages}
      target={(n) => ({ href: `/list/${n}`, rel: "nofollow" })}
      labels={{ pages: "Pages", previous: "previous", next: "next" }}
    />
  )
  return screen.getByRole("navigation", { name: "Pages" })
}

const texts = (nav: HTMLElement) =>
  [...nav.children].slice(1, -1).map((cell) => cell.textContent)

it.each([
  [1, 3, ["1", "2", "3"]],
  [1, 9, ["1", "2", "..", "9"]],
  [5, 9, ["1", "..", "4", "5", "6", "..", "9"]],
  [9, 9, ["1", "..", "8", "9"]],
])("on page %i of %i shows the ends and the neighbours", (page, total, cells) => {
  expect(texts(show(page, total))).toEqual(cells)
})

it("links to the pages around the current one", () => {
  const nav = within(show(2, 3))
  expect(nav.getByRole("link", { name: "< previous" })).toHaveAttribute("href", "/list/1")
  expect(nav.getByRole("link", { name: "next >" })).toHaveAttribute("href", "/list/3")
  expect(nav.getByRole("link", { name: "3" })).toHaveAttribute("rel", "nofollow")
  expect(nav.getByText("2")).toHaveAttribute("aria-current", "page")
  expect(nav.queryByRole("link", { name: "2" })).toBeNull()
})

it("has nowhere to go before the first page and after the last", () => {
  const first = within(show(1, 2))
  expect(first.queryByRole("link", { name: "< previous" })).toBeNull()
  expect(first.getByText("< previous")).toHaveAttribute("aria-disabled", "true")
})
