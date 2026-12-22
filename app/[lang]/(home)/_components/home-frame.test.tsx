import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { LOCALES } from "@/lib/i18n"

import { HomeBelow } from "./home-below"
import { HomeFrame } from "./home-frame"
import type { HomeRow } from "./home-section"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

const POSTS: HomeRow[] = [1, 2, 3].map((n) => ({
  href: `/blog/post-${n}`,
  date: "2026-01-01",
  title: `Post ${n}`,
  excerpt: "Excerpt",
  tag: "#java",
}))

describe.each(
  LOCALES.flatMap((lang) => [
    { lang, posts: POSTS, with: "posts" },
    { lang, posts: [], with: "no posts" },
  ])
)("home page in $lang with $with", ({ lang, posts }) => {
  it("numbers its lines from 1 without gaps", () => {
    render(
      <HomeFrame
        lang={lang}
        files={[]}
        below={<HomeBelow lang={lang} posts={posts} />}
        aside={null}
      />
    )
    const numbers = [...screen.getByRole("main").querySelectorAll("[aria-hidden]")]
      .map((el) => el.textContent ?? "")
      .filter((text) => /^\d+$/.test(text))
      .map(Number)

    expect(numbers.length).toBeGreaterThan(15)
    expect(numbers).toEqual(numbers.map((_, i) => i + 1))
  })
})

it("reads section headings as words, not as code", () => {
  render(<HomeBelow lang="en" posts={POSTS} />)
  const names = ["Latest writing", "Selected projects"]
  for (const name of names)
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument()
})

it("leaves the posts section out when there are no posts", () => {
  render(<HomeBelow lang="en" posts={[]} />)
  expect(
    screen.queryByRole("heading", { name: "Latest writing" })
  ).not.toBeInTheDocument()
  expect(screen.queryByRole("link", { name: "all posts" })).not.toBeInTheDocument()
  expect(
    screen.getByRole("heading", { name: "Selected projects" })
  ).toBeInTheDocument()
})
