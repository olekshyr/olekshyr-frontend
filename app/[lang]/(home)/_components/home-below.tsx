import { Tok } from "@/components/site/code-block"
import { LineNo } from "@/components/site/line-no"
import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import { PROFILE, displayUrl } from "@/lib/profile"
import { PROJECTS } from "@/lib/projects"

import { LINK } from "./home-below.constants"
import { homeLines } from "./home-lines"
import { HomeSection, type HomeRow } from "./home-section"
import { LATEST_POSTS } from "./latest-posts"

/** The first three projects. */
const featuredProjects = (lang: Locale): HomeRow[] =>
  PROJECTS.slice(0, 3).map((project) => ({
    variant: "project",
    href: `/projects/${project.slug}`,
    name: project.slug,
    description: project.about[lang],
    stack: project.stack.length > 0 ? project.stack.join(", ") : "[stack]",
  }))

/** Everything after line 10, `// below the fold`, numbered without gaps. */
export function HomeBelow({
  lang,
  posts,
}: {
  lang: Locale
  /** the latest posts; none leaves the section out */
  posts: HomeRow[]
}) {
  const t = getDictionary(lang)
  const projects = featuredProjects(lang)
  const lines = homeLines(posts, projects)

  return (
    <>
      {lines.posts !== null && (
        <HomeSection
          lang={lang}
          no={lines.posts}
          tag="LatestPosts"
          props={
            <>
              {" "}
              <Tok n>limit</Tok>={"{"}
              <Tok n>{LATEST_POSTS}</Tok>
              {"}"}
            </>
          }
          heading={t.latestWriting}
          rows={posts}
          moreHref="/blog"
          moreLabel="all posts"
        />
      )}
      <HomeSection
        lang={lang}
        no={lines.projects}
        tag="FeaturedProjects"
        props={
          <>
            {" "}
            <Tok n>limit</Tok>={"{"}
            <Tok n>3</Tok>
            {"}"}
          </>
        }
        heading={t.selectedProjects}
        rows={projects}
        moreHref="/projects"
        moreLabel="all projects"
      />
      <footer className="mt-16 flex flex-col gap-1.5 border-t border-frame pt-6 text-code leading-[1.9] max-sm:-mx-4 max-sm:mt-6 max-sm:px-4 max-sm:py-5 max-sm:text-caption">
        <div className="flex gap-5 px-2 max-sm:hidden">
          <LineNo n={lines.footer} />
          <span>
            <Tok c>&lt;</Tok>
            <Tok t>Footer</Tok>
            <Tok c> /&gt;</Tok>
          </span>
        </div>
        <div className="flex gap-5 px-2 max-sm:px-0">
          <LineNo n={lines.footer + 1} />
          <span className="min-w-0 break-words text-secondary">
            email{" "}
            {PROFILE.email ? (
              <a href={`mailto:${PROFILE.email}`} className={LINK}>
                {PROFILE.email}
              </a>
            ) : (
              <Tok t>[your email]</Tok>
            )}{" "}
            <span className="max-sm:hidden">| </span>
            <br className="sm:hidden" />
            github{" "}
            {PROFILE.github ? (
              <a href={PROFILE.github} className={LINK}>
                {displayUrl(PROFILE.github)}
              </a>
            ) : (
              <Tok t>[your profile]</Tok>
            )}
          </span>
        </div>
        <div className="flex gap-5 px-2 max-sm:px-0">
          <LineNo n={lines.footer + 2} />
          <Tok c>
            {"// built with Spring and Next.js"}
            <span className="max-sm:hidden">, source on GitHub</span>
          </Tok>
        </div>
      </footer>
    </>
  )
}
