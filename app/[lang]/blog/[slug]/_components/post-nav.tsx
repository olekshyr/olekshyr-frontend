import { localePath, type Locale } from "@/lib/i18n"

import { PostNavLink } from "./post-nav-link"

type Neighbour = { slug: string; title: string }

/** Links to the posts before and after this one, or back to the list. */
export function PostNav({
  lang,
  labels,
  previous,
  next,
}: {
  lang: Locale
  labels: { allPosts: string; previousPost: string; nextPost: string }
  previous?: Neighbour
  next?: Neighbour
}) {
  return (
    <nav className="mt-3 flex flex-wrap justify-between gap-4 border-t border-line pt-5 text-label max-sm:mt-2 max-sm:flex-col max-sm:flex-nowrap max-sm:gap-0 max-sm:pt-0">
      {previous ? (
        <PostNavLink
          href={localePath(lang, `/blog/${previous.slug}`)}
          label={labels.previousPost}
          before="< "
        >
          {previous.title}
        </PostNavLink>
      ) : (
        <PostNavLink href={localePath(lang, "/blog")} before="< ">
          {labels.allPosts}
        </PostNavLink>
      )}
      {next && (
        <PostNavLink
          href={localePath(lang, `/blog/${next.slug}`)}
          label={labels.nextPost}
          after=" >"
        >
          {next.title}
        </PostNavLink>
      )}
    </nav>
  )
}
