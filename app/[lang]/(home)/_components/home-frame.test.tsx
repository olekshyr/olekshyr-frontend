import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { LOCALES } from "@/lib/i18n"

import { HomeBelow } from "./home-below"
import { HomeFrame } from "./home-frame"

describe.each(LOCALES)("home page in %s", (lang) => {
  it("numbers its lines from 1 without gaps", () => {
    render(
      <HomeFrame
        lang={lang}
        files={[]}
        below={<HomeBelow lang={lang} />}
        aside={null}
      />
    )
    const numbers = [...screen.getByRole("main").querySelectorAll("[aria-hidden]")]
      .map((el) => el.textContent ?? "")
      .filter((text) => /^\d+$/.test(text))
      .map(Number)

    expect(numbers.length).toBeGreaterThan(20)
    expect(numbers).toEqual(numbers.map((_, i) => i + 1))
  })
})

it("reads section headings as words, not as code", () => {
  render(<HomeBelow lang="en" />)
  const names = ["Latest writing", "Selected projects"]
  for (const name of names)
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument()
})
