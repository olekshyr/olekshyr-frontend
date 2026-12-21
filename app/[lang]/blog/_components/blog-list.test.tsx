import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { DEFAULT_VIEW, type BlogView } from "@/lib/blog-view"
import { getDictionary } from "@/lib/dictionary"

import { BlogList, type BlogListRow } from "./blog-list"

const row = (slug: string, translated = true): BlogListRow => ({
  slug,
  href: `/uk/blog/${slug}`,
  date: "2026-01-02",
  title: `Title ${slug}`,
  excerpt: "Excerpt",
  tags: [{ slug: "java", name: "Java" }],
  translated,
})

const show = (view: Partial<BlogView> = {}, rows = [row("a"), row("b", false)]) =>
  render(
    <BlogList
      lang="uk"
      view={{ ...DEFAULT_VIEW, ...view }}
      rows={rows}
      tags={[{ slug: "java", name: "Java" }]}
      totalPages={3}
      firstNo={11}
      labels={getDictionary("uk")}
    />
  )

it("links a translated post and not an untranslated one", () => {
  show()
  expect(screen.getByRole("link", { name: /Title a/ })).toHaveAttribute("href", "/uk/blog/a")
  expect(screen.getByText("Title b")).toBeInTheDocument()
  expect(screen.queryByRole("link", { name: /Title b/ })).toBeNull()
})

it("keeps filtered views out of search engines", () => {
  show()
  const tag = screen.getByRole("link", { name: "Java" })
  expect(tag).toHaveAttribute("href", "/uk/blog/tag/java")
  expect(tag).toHaveAttribute("rel", "nofollow")
  expect(screen.getByRole("link", { name: "2" })).not.toHaveAttribute("rel")
})

it("goes back to page 1 when the tag or the order changes", () => {
  show({ tag: "java", page: 2 })
  expect(screen.getByRole("link", { name: "усі" })).toHaveAttribute("href", "/uk/blog")
  expect(screen.getByRole("link", { name: "дата: спершу нові" })).toHaveAttribute(
    "href",
    "/uk/blog/tag/java/sort/oldest"
  )
  // paging keeps the tag
  expect(screen.getByRole("link", { name: "3" })).toHaveAttribute("href", "/uk/blog/tag/java/page/3")
})

it("says so when there are no posts", () => {
  show({}, [])
  expect(screen.getByText("Дописів ще немає.")).toBeInTheDocument()
})
