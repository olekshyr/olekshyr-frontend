import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { LangSwitch } from "@/components/site/lang-switch"
import { OpenTabs } from "@/components/site/open-tabs"
import { Shell } from "@/components/site/shell"
import { explorerFiles } from "@/components/site/site-files"
import { postEntries, siteEntries } from "@/components/site/start/start-entries"
import { startLabels } from "@/components/site/start/start-labels"
import { getPosts } from "@/lib/api"
import { getDictionary } from "@/lib/dictionary"
import { EMPTY_PATH } from "@/lib/editor-tabs"
import { LOCALE_LABEL, hasLocale } from "@/lib/i18n"

import { EmptyEditor } from "./_components/empty-editor"

type Props = PageProps<"/[lang]/empty">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  return {
    title: `${getDictionary(lang).noFiles} | olekshyr.dev`,
    // a state of the editor, not content
    robots: { index: false, follow: true },
  }
}

/** The editor after its last tab was closed. */
export default async function Empty({ params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { noFiles, openFiles, closeTab, searchTitle } = getDictionary(lang)
  // it must not fail with the API: without posts it still opens the pages
  const posts = await getPosts(lang).catch(() => null)

  return (
    <Shell
      lang={lang}
      path="~/"
      files={explorerFiles(lang, null)}
      status={{ branch: "main", type: "0 files", locale: LOCALE_LABEL[lang] }}
      langSwitch={<LangSwitch lang={lang} path={EMPTY_PATH} />}
    >
      <h1 className="sr-only">{noFiles}</h1>
      {/* tabs can still be open here, after Back */}
      <OpenTabs lang={lang} labels={{ openFiles, closeTab, searchTitle }} />
      <EmptyEditor
        lang={lang}
        pages={siteEntries(lang)}
        posts={posts && postEntries(posts)}
        labels={startLabels(lang)}
      />
    </Shell>
  )
}
