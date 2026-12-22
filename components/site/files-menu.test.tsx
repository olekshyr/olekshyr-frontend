import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, it } from "vitest"

import { FilesMenu } from "./files-menu"
import { LangSwitch } from "./lang-switch"

beforeEach(() => {
  render(
    <FilesMenu
      branch="main"
      locale="EN"
      labels={{
        menu: "menu",
        close: "close",
        explorer: "explorer",
        language: "language",
        theme: "theme",
      }}
      files={
        <a href="#about" aria-current="true">
          about.md
        </a>
      }
      langSwitch={<LangSwitch lang="en" path="/" />}
      themeSwitch={null}
    />
  )
})

const openMenu = () =>
  userEvent.click(screen.getByRole("button", { name: "menu" }))

it("opens the explorer and closes it with the button or Escape", async () => {
  expect(screen.queryByRole("dialog")).toBeNull()
  await openMenu()
  expect(screen.getByRole("dialog", { name: "explorer" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "close" }))
  expect(screen.queryByRole("dialog")).toBeNull()

  await openMenu()
  await userEvent.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("closes when a file is opened", async () => {
  await openMenu()
  await userEvent.click(screen.getByRole("link", { name: "about.md" }))
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("has the languages, and closes when one is picked", async () => {
  await openMenu()
  await userEvent.click(screen.getByRole("link", { name: "UA" }))
  expect(screen.queryByRole("dialog")).toBeNull()
})
