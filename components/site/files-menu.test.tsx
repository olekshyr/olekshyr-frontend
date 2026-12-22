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
        files: "files",
        close: "close",
        explorer: "explorer",
        language: "language",
        theme: "theme",
        changeLanguage: "Change language",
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

const openFiles = () =>
  userEvent.click(screen.getByRole("button", { name: "files" }))

it("opens the explorer and closes it with the button or Escape", async () => {
  expect(screen.queryByRole("dialog")).toBeNull()
  await openFiles()
  expect(screen.getByRole("dialog", { name: "explorer" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "close" }))
  expect(screen.queryByRole("dialog")).toBeNull()

  await openFiles()
  await userEvent.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("closes when a file is opened", async () => {
  await openFiles()
  await userEvent.click(screen.getByRole("link", { name: "about.md" }))
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("goes to the languages from the language button", async () => {
  await userEvent.click(
    screen.getByRole("button", { name: "EN. Change language" })
  )
  expect(screen.getByRole("link", { name: "EN" })).toHaveFocus()
})
