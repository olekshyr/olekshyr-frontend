import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { Tok } from "@/components/site/code-block"
import { HomeFrame } from "@/components/site/home-frame"
import { LineNo } from "@/components/site/line-no"
import { explorerFiles } from "@/components/site/site-files"
import {
  ListRow,
  type PostRowProps,
  type ProjectRowProps,
} from "@/components/site/list-row"
import { SplitPane } from "@/components/site/split-pane"
import { hasLocale, localeAlternates, localePath, type Locale } from "@/lib/i18n"
import { PROJECTS } from "@/lib/projects"

/** A row before the page numbers its lines. */
type Row = Omit<PostRowProps, "no"> | Omit<ProjectRowProps, "no">

const POSTS: Row[] = [
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title one]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#java",
  },
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title two]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#react",
  },
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title three]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#site",
  },
]

/** The first three projects. */
const featuredProjects = (lang: Locale): Row[] =>
  PROJECTS.slice(0, 3).map((project) => ({
    variant: "project",
    href: `/projects/${project.slug}`,
    name: project.slug,
    description: project.about[lang],
    stack: project.stack.length > 0 ? project.stack.join(", ") : "[stack]",
  }))

/** Lines a section takes: its tag, its rows and the "all" link. */
const sectionLines = (rows: Row[]) => rows.length + 2

function Section({
  lang,
  no,
  tag,
  props,
  heading,
  rows,
  moreHref,
  moreLabel,
}: {
  lang: Locale
  /** line number of the tag; the rows and the link count on from it */
  no: number
  tag: string
  props?: ReactNode
  /** what screen readers hear in place of the tag */
  heading: string
  rows: Row[]
  moreHref: string
  moreLabel: string
}) {
  return (
    <section className="mt-14 flex flex-col gap-3.5">
      <h2 className="relative m-0 flex gap-5 px-2 text-code font-normal">
        <LineNo n={no} />
        {/* absolute: `relative` above keeps it from stretching the page */}
        <span className="sr-only">{heading}</span>
        <span aria-hidden="true">
          <Tok c>&lt;</Tok>
          <Tok t>{tag}</Tok>
          {props}
          <Tok c> /&gt;</Tok>
        </span>
      </h2>
      <div className="flex flex-col border-t border-frame">
        {rows.map((row, i) => (
          <ListRow
            key={i}
            {...row}
            no={no + 1 + i}
            href={localePath(lang, row.href)}
          />
        ))}
      </div>
      <div className="flex gap-5 px-2">
        <LineNo n={no + sectionLines(rows) - 1} />
        <Link
          href={localePath(lang, moreHref)}
          className="text-code text-accent underline underline-offset-5 hover:text-accent-hover"
        >
          {moreLabel}
        </Link>
      </div>
    </section>
  )
}

/** Everything after line 10, `// below the fold`, numbered without gaps. */
const below = (lang: Locale) => {
  const projects = featuredProjects(lang)
  const postsNo = 11
  const projectsNo = postsNo + sectionLines(POSTS)
  const footerNo = projectsNo + sectionLines(projects)

  return (
    <>
      <Section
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
      <Section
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
            email <Tok t>[your email]</Tok> | github <Tok t>[your profile]</Tok>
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

const ASIDE = (
  <SplitPane fileName="photo.jpg" caption="photo.jpg | image/jpeg">
    <Image
      src="/photo.png"
      alt="Oleksandr outdoors, with pine trees behind him"
      width={953}
      height={1271}
      sizes="(min-width: 1024px) 30vw, 100vw"
      className="block h-auto max-h-[80dvh] w-auto lg:max-h-[calc(100dvh-17rem)] max-w-full border border-frame object-contain"
    />
  </SplitPane>
)

const DESCRIPTION: Record<Locale, string> = {
  en: "Notes, projects and a CV.",
  uk: "Нотатки, проєкти та резюме.",
  ja: "ノート、プロジェクト、履歴書。",
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  return {
    description: DESCRIPTION[lang],
    alternates: localeAlternates(lang, "/"),
  }
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return (
    <HomeFrame
      lang={lang}
      files={explorerFiles(lang, "home")}
      below={below(lang)}
      aside={ASIDE}
    />
  )
}
