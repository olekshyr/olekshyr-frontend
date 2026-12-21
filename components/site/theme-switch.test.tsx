import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, it, vi } from "vitest"

import { THEME_KEY } from "@/lib/theme"

import { ThemeSwitch } from "./theme-switch"

const theme = () => document.documentElement.dataset.theme
const button = (name: string) => screen.getByRole("button", { name })

beforeEach(() => {
  localStorage.clear()
  // an OS set to light
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }))
})

it("follows the OS until a theme is chosen", () => {
  render(<ThemeSwitch />)
  expect(button("system")).toHaveAttribute("aria-pressed", "true")
  expect(theme()).toBe("light")
})

it("applies and stores a choice, and forgets it on system", async () => {
  const user = userEvent.setup()
  render(<ThemeSwitch />)

  await user.click(button("dark"))
  expect(button("dark")).toHaveAttribute("aria-pressed", "true")
  expect(theme()).toBe("dark")
  expect(localStorage.getItem(THEME_KEY)).toBe("dark")

  await user.click(button("system"))
  expect(theme()).toBe("light")
  expect(localStorage.getItem(THEME_KEY)).toBeNull()
})
