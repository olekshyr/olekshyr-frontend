import { Tok } from "@/components/site/code-block"
import { LineNo } from "@/components/site/line-no"
import type { Locale } from "@/lib/i18n"
import { PROFILE, displayUrl } from "@/lib/profile"
import { PROJECTS } from "@/lib/projects"

import { LINK, POSTS } from "./home-below.constants"
import { HomeSection, sectionLines, type HomeRow } from "./home-section"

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
export function HomeBelow({ lang }: { lang: Locale }) {
  const projects = featuredProjects(lang)
  const postsNo = 11
  const projectsNo = postsNo + sectionLines(POSTS)
  const footerNo = projectsNo + sectionLines(projects)

  return (
    <>
      <HomeSection
        lang={lang}
        no={postsNo}
        tag="LatestPosts"
        props={
          <>
            {" "}
            <Tok n>limit</Tok>={"{"}
            <Tok n>3</Tok>
            {"}"}
          </>
        }
        heading="Latest writing"
        rows={POSTS}
        moreHref="/blog"
        moreLabel="all posts"
      />
      <HomeSection
        lang={lang}
        no={projectsNo}
        tag="FeaturedProjects"
        props={
          <>
            {" "}
            <Tok n>limit</Tok>={"{"}
            <Tok n>3</Tok>
            {"}"}
          </>
        }
        heading="Selected projects"
        rows={projects}
        moreHref="/projects"
        moreLabel="all projects"
      />
      <footer className="mt-16 flex flex-col gap-1.5 border-t border-frame pt-6 text-code leading-[1.9]">
        <div className="flex gap-5 px-2">
          <LineNo n={footerNo} />
          <span>
            <Tok c>&lt;</Tok>
            <Tok t>Footer</Tok>
            <Tok c> /&gt;</Tok>
          </span>
        </div>
        <div className="flex gap-5 px-2">
          <LineNo n={footerNo + 1} />
          <span className="text-secondary">
            email{" "}
            {PROFILE.email ? (
              <a href={`mailto:${PROFILE.email}`} className={LINK}>
                {PROFILE.email}
              </a>
            ) : (
              <Tok t>[your email]</Tok>
            )}{" "}
            | github{" "}
            {PROFILE.github ? (
              <a href={PROFILE.github} className={LINK}>
                {displayUrl(PROFILE.github)}
              </a>
            ) : (
              <Tok t>[your profile]</Tok>
            )}
          </span>
        </div>
        <div className="flex gap-5 px-2">
          <LineNo n={footerNo + 2} />
          <Tok c>{"// built with Spring and Next.js, source on GitHub"}</Tok>
        </div>
      </footer>
    </>
  )
}
