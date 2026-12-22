import { getPosts } from "@/lib/api"
import { LOCALES } from "@/lib/i18n"
import { PROJECTS } from "@/lib/projects"

import { LocalePick } from "./_components/locale-pick"
import { NotFoundView } from "./_components/not-found-view"

/** Paths of the pages that exist, for the closest-match suggestion. */
async function existingPaths(): Promise<string[]> {
  // the 404 page must not fail with the API
  const posts = await Promise.all(
    LOCALES.map((locale) => getPosts(locale).catch(() => []))
  )
  const slugs = new Set(posts.flat().map((post) => post.slug))
  return [
    "/",
    "/blog",
    "/projects",
    "/about",
    "/resume",
    "/contact",
    "/life/anime",
    ...PROJECTS.map((project) => `/projects/${project.slug}`),
    ...[...slugs].map((slug) => `/blog/${slug}`),
  ]
}

/**
 * The 404 page. `not-found` receives no params, so every locale's view is
 * rendered and the browser-side `LocalePick` shows the one of the URL.
 */
export default async function NotFound() {
  const candidates = await existingPaths()
  return (
    <LocalePick
      views={{
        en: <NotFoundView lang="en" candidates={candidates} />,
        uk: <NotFoundView lang="uk" candidates={candidates} />,
        ja: <NotFoundView lang="ja" candidates={candidates} />,
      }}
    />
  )
}
