import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { ContactDetail } from "./contact-detail"

it("links a known value", () => {
  render(
    <ContactDetail name="email" href="mailto:a@b.test" text="a@b.test" placeholder="[email]" />
  )
  expect(screen.getByRole("link", { name: "a@b.test" })).toHaveAttribute("href", "mailto:a@b.test")
  expect(screen.queryByText("[email]")).toBeNull()
})

it("shows a placeholder, not a link, for an unknown one", () => {
  render(<ContactDetail name="email" href={null} text={null} placeholder="[email]" />)
  expect(screen.getByText("[email]")).toBeInTheDocument()
  expect(screen.queryByRole("link")).toBeNull()
})
