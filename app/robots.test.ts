import { expect, it } from "vitest"

import { DEFAULT_ANIME_VIEW, animeViewPath } from "@/lib/anime-view"
import { DEFAULT_VIEW, blogViewPath } from "@/lib/blog-view"
import { LOCALES, localePath } from "@/lib/i18n"

import robots from "./robots"

const blocked = (path: string) => {
  const { disallow } = robots().rules as { disallow: string[] }
  return disallow.some((prefix) => path.startsWith(prefix))
}

it.each(LOCALES)("blocks filtered and sorted views in %s, not pages", (lang) => {
  const blog = { ...DEFAULT_VIEW, page: 2 }
  const anime = { ...DEFAULT_ANIME_VIEW, page: 2 }
  const at = (path: string) => blocked(localePath(lang, path))

  expect(at(blogViewPath(blog))).toBe(false)
  expect(at(blogViewPath({ ...blog, tag: "java" }))).toBe(true)
  expect(at(blogViewPath({ ...blog, oldest: true }))).toBe(true)

  expect(at(animeViewPath(anime))).toBe(false)
  expect(at(animeViewPath({ ...anime, kind: "manga" }))).toBe(true)
  expect(at(animeViewPath({ ...anime, status: "dropped" }))).toBe(true)
  expect(at(animeViewPath({ ...anime, sort: "score" }))).toBe(true)
})
