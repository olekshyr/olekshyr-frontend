import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { EditorPane } from "@/components/site/editor-pane"
import {
  AUTHOR,
  JsonLd,
  absoluteUrl,
  blogPosting,
  blogRef,
} from "@/components/site/json-ld"
import { LangSwitch } from "@/components/site/lang-switch"
import { Prose, ProseMeta, ProseTitle } from "@/components/site/prose"
import { Shell } from "@/components/site/shell"
import { explorerFiles } from "@/components/site/site-files"
import { Button } from "@/components/ui/button"
import { getPost, getPosts } from "@/lib/api"
import { getDictionary } from "@/lib/dictionary"
import {
  HTML_LANG,
  LOCALES,
  LOCALE_LABEL,
  hasLocale,
  localeAlternates,
  localePath,
} from "@/lib/i18n"
import { withOutline } from "@/lib/post-body"

import { Outline } from "./_components/outline"
import { OutlineMenu } from "./_components/outline-menu"
import { PostNav } from "./_components/post-nav"

type Props = PageProps<"/[lang]/blog/[slug]">

/**
 * The whole page depends on the URL and a wrong URL must answer 404, which a
 * streamed page cannot, so it renders in one piece (no shared App Shell).
 */
export const instant = false

/**
 * A post that was not prerendered waits for its complete page on the first
 * request, so an unknown slug answers 404 instead of a 200 shell.
 */
export const ensureStatic = "navigation"

/** Cache Components needs at least one entry; this slug is never a real post. */
const NO_POSTS = "-"

/** Prerender the posts published in each locale; the rest render on demand. */
export async function generateStaticParams({
  params,
}: {
  params: { lang: string }
}) {
  if (!hasLocale(params.lang)) return [{ slug: NO_POSTS }]
  const posts = await getPosts(params.lang)
  return posts.length > 0
    ? posts.map((post) => ({ slug: post.slug }))
    : [{ slug: NO_POSTS }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang)) return {}

  const result = await getPost(slug, lang)
  if (result.status === "missing") return {}
  if (result.status === "untranslated") {
    // nothing to index in this locale
    return { robots: { index: false } }
  }

  const { post } = result
  return {
    title: `${post.metaTitle} | olekshyr.dev`,
    description: post.metaDescription,
    alternates: localeAlternates(lang, `/blog/${slug}`, post.availableLocales),
    openGraph: {
      type: "article",
      title: post.metaTitle,
      description: post.metaDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      locale: HTML_LANG[lang],
    },
  }
}

export default async function BlogPost({ params }: Props) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()

  const result = await getPost(slug, lang)
  if (result.status === "missing") notFound()

  const t = getDictionary(lang)
  const frame = {
    lang,
    path: `~/blog/${slug}.md`,
    files: explorerFiles(lang, "post"),
    status: { branch: "main", type: "markdown", locale: LOCALE_LABEL[lang] },
    langSwitch: <LangSwitch lang={lang} path={`/blog/${slug}`} />,
  }
  const tabs = {
    tab: `${slug}.md`,
    inactiveTabs: [{ name: "index.tsx", href: localePath(lang, "/blog") }],
  }

  if (result.status === "untranslated") {
    // the post exists somewhere: ask the other locales which, and for a title
    const others = await Promise.all(
      LOCALES.filter((locale) => locale !== lang).map(async (locale) => {
        const other = await getPost(slug, locale)
        return other.status === "ok" ? { locale, title: other.post.title } : null
      })
    )
    const found = others.filter((other) => other !== null)
    const entry = {
      title: found[0]?.title,
      available: found.map((other) => other.locale),
    }
    return (
      <Shell {...frame}>
        <EditorPane {...tabs} className="flex flex-col gap-5">
          <Prose>
            <ProseTitle>{entry.title ?? slug}</ProseTitle>
            <ProseMeta>{t.notTranslated}</ProseMeta>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-label text-muted">{t.availableIn}</span>
              {entry.available.map((locale) => (
                <Button key={locale} asChild variant="ghost">
                  <Link
                    href={localePath(locale, `/blog/${slug}`)}
                    hrefLang={HTML_LANG[locale]}
                  >
                    {LOCALE_LABEL[locale]}
                  </Link>
                </Button>
              ))}
            </div>
            <PostNav lang={lang} labels={t} />
          </Prose>
        </EditorPane>
      </Shell>
    )
  }

  const { post } = result
  const { html, outline } = withOutline(post.body)
  const others = post.availableLocales.filter((locale) => locale !== lang)

  return (
    <Shell {...frame}>
      <EditorPane
        {...tabs}
        aside={<Outline label={t.outline} title={post.title} items={outline} />}
      >
        <Prose className="max-w-170">
          <div className="text-[12px] break-words text-muted sm:hidden">
            {frame.path}
          </div>
          <ProseTitle id="top">{post.title}</ProseTitle>
          <ProseMeta className="max-sm:text-caption max-sm:leading-[1.7]">
            <time dateTime={post.publishedAt}>
              {post.publishedAt.slice(0, 10)}
            </time>
            {` | ${post.readTimeMinutes} ${t.min}`}
            {post.tags.length > 0 && " | "}
            <span className="text-syntax-type">
              {post.tags.map((tag) => `#${tag.name}`).join(" ")}
            </span>
            <span className="max-sm:hidden">
              {` | ${post.availableLocales.map((l) => LOCALE_LABEL[l]).join(" ")}`}
            </span>
            {others.length > 0 && (
              <span className="block sm:hidden">
                {t.alsoIn} {others.map((l) => LOCALE_LABEL[l]).join(", ")}
              </span>
            )}
          </ProseMeta>
          <OutlineMenu label={t.outline} items={outline} />
          <div
            className="post-body"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <PostNav
            lang={lang}
            labels={t}
            previous={post.previous ?? undefined}
            next={post.next ?? undefined}
          />
        </Prose>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            ...blogPosting(post, lang),
            description: post.metaDescription,
            dateModified: post.updatedAt,
            mainEntityOfPage: absoluteUrl(lang, `/blog/${slug}`),
            isPartOf: blogRef(lang),
            publisher: AUTHOR,
          }}
        />
      </EditorPane>
    </Shell>
  )
}
