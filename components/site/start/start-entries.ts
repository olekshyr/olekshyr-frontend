import type { PostSummary } from "@/lib/api"
import { getDictionary } from "@/lib/dictionary"
import { openFileOf } from "@/lib/editor-tabs"
import type { Locale } from "@/lib/i18n"
import { PROJECTS } from "@/lib/projects"
import type { StartEntry } from "@/lib/start-search"

const entry = (path: string, label: string): StartEntry => ({
  path,
  file: openFileOf(path),
  label,
})

/** The pages and projects the start view offers, named in the locale. */
export function siteEntries(lang: Locale): StartEntry[] {
  const t = getDictionary(lang)
  return [
    entry("/", t.home),
    entry("/blog", t.blog),
    entry("/projects", t.projects),
    entry("/about", t.about),
    entry("/resume", t.resume),
    entry("/life/anime", t.anime),
    entry("/contact", t.contact),
    ...PROJECTS.map(({ slug }) => entry(`/projects/${slug}`, slug)),
  ]
}

/** Posts, in the order given: the newest first. */
export const postEntries = (posts: PostSummary[]): StartEntry[] =>
  posts.map((post) => ({
    ...entry(`/blog/${post.slug}`, post.title),
    tags: post.tags.map((tag) => tag.name),
  }))
