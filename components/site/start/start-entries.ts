import type { PostSummary } from "@/lib/api"
import { getDictionary } from "@/lib/dictionary"
import { openFileOf } from "@/lib/editor-tabs"
import type { Locale } from "@/lib/i18n"
import { PROJECTS } from "@/lib/projects"
import type { StartEntry, StartIconName } from "@/lib/start-search"

const entry = (
  path: string,
  label: string,
  icon: StartIconName
): StartEntry => ({ path, file: openFileOf(path), label, icon })

/** The pages and projects the start view offers, named in the locale. */
export function siteEntries(lang: Locale): StartEntry[] {
  const t = getDictionary(lang)
  return [
    entry("/", t.home, "home"),
    entry("/blog", t.blog, "blog"),
    entry("/projects", t.projects, "projects"),
    entry("/about", t.about, "about"),
    entry("/resume", t.resume, "resume"),
    entry("/life/anime", t.anime, "anime"),
    entry("/contact", t.contact, "contact"),
    ...PROJECTS.map(({ slug }) =>
      entry(`/projects/${slug}`, slug, "project")
    ),
  ]
}

/** Posts, in the order given: the newest first. */
export const postEntries = (posts: PostSummary[]): StartEntry[] =>
  posts.map((post) => ({
    ...entry(`/blog/${post.slug}`, post.title, "post"),
    date: post.publishedAt.slice(0, 10),
    tags: post.tags.map((tag) => tag.name),
  }))
