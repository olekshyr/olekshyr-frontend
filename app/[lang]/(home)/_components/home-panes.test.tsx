import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import { HomePanes } from "./home-panes"

it("switches between the code and the photo", async () => {
  render(<HomePanes code="code" photo="photo" />)
  const tab = (name: string) => screen.getByRole("button", { name })
  expect(tab("home.tsx")).toHaveAttribute("aria-pressed", "true")

  await userEvent.click(tab("photo.jpg"))
  expect(tab("photo.jpg")).toHaveAttribute("aria-pressed", "true")
  expect(tab("home.tsx")).toHaveAttribute("aria-pressed", "false")
})
