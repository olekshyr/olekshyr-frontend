import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { EditorPane } from "@/components/site/editor-pane"
import { AUTHOR, JsonLd, absoluteUrl } from "@/components/site/json-ld"
import { LangSwitch } from "@/components/site/lang-switch"
import { ProseP, ProseTitle } from "@/components/site/prose"
import { Shell } from "@/components/site/shell"
import { explorerFiles } from "@/components/site/site-files"
import { ABOUT } from "@/lib/about"
import { getDictionary } from "@/lib/dictionary"
import {
  HTML_LANG,
  LOCALE_LABEL,
  hasLocale,
  localeAlternates,
  localePath,
} from "@/lib/i18n"

import { NEXT } from "./page.constants"

type Props = PageProps<"/[lang]/about">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDictionary(lang)
  return {
    title: `${t.about} | olekshyr.dev`,
    description: t.aboutDescription,
    alternates: localeAlternates(lang, "/about"),
  }
}

export default async function About({ params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)

  return (
    <Shell
      lang={lang}
      path="~/about.md"
      files={explorerFiles(lang, "about")}
      status={{ branch: "main", type: "markdown", locale: LOCALE_LABEL[lang] }}
      langSwitch={<LangSwitch lang={lang} path="/about" />}
    >
      <EditorPane lang={lang} path="/about">
        <article className="flex max-w-170 flex-col gap-5">
          <ProseTitle>{t.about}</ProseTitle>
          {ABOUT[lang].map((paragraph) => (
            <ProseP key={paragraph}>{paragraph}</ProseP>
          ))}
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-code">
            {NEXT.map(({ file, path }) => (
              <Link
                key={path}
                href={localePath(lang, path)}
                className="text-accent underline underline-offset-5 hover:text-accent-hover"
              >
                {file}
              </Link>
            ))}
          </nav>
        </article>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "@id": absoluteUrl(lang, "/about"),
            url: absoluteUrl(lang, "/about"),
            name: `${t.about} | olekshyr.dev`,
            inLanguage: HTML_LANG[lang],
            mainEntity: AUTHOR,
          }}
        />
      </EditorPane>
    </Shell>
  )
}
