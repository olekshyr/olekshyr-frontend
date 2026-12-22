import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { AuthorCard } from "./author-card"

it("links to the About page in the page's language", () => {
  render(<AuthorCard lang="uk" />)
  const card = screen.getByRole("link", { name: /Oleksandr/ })
  expect(card).toHaveAttribute("href", "/uk/about")
  expect(card).toHaveTextContent("Фронтенд-розробник, також фулстек на Java і Spring")
})
