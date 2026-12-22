import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Tok } from "@/components/site/code-block"
import { EditorPane } from "@/components/site/editor-pane"
import { LangSwitch } from "@/components/site/lang-switch"
import { ProseTitle } from "@/components/site/prose"
import { Shell } from "@/components/site/shell"
import { explorerFiles } from "@/components/site/site-files"
import {
  animeViewPath,
  isAnimeFiltered,
  selectAnime,
  type AnimeView,
} from "@/lib/anime-view"
import { getDictionary } from "@/lib/dictionary"
import { LOCALE_LABEL, localeAlternates, type Locale } from "@/lib/i18n"
import { getAnimeList } from "@/lib/mal"

import { AnimeList } from "./anime-list"

/**
 * Metadata of a view of the list, by the blog list's rules: pages of the plain
 * list are self-canonical, filtered and re-sorted views are not indexed.
 */
export function animeListMetadata(lang: Locale, view: AnimeView): Metadata {
  const t = getDictionary(lang)
  const title = [t.anime, view.page > 1 && `${t.page} ${view.page}`]
    .filter(Boolean)
    .join(", ")

  return {
    title: `${title} | olekshyr.dev`,
    description: t.animeDescription,
    ...(isAnimeFiltered(view)
      ? { robots: { index: false, follow: true } }
      : { alternates: localeAlternates(lang, animeViewPath(view)) }),
  }
}

/** One view of the list: `/life/anime`, `/life/anime/sort/score/page/2`, ... */
export async function AnimeListPage({
  lang,
  view,
}: {
  lang: Locale
  view: AnimeView
}) {
  const t = getDictionary(lang)

  // the page outlives MyAnimeList being down or not configured
  const entries = await getAnimeList(lang)
  const selection = entries && selectAnime(entries, view)

  // a filter nothing matches, or a page past the end, is not a page of this
  // site; the plain list always is, even when it is empty
  const plain = !isAnimeFiltered(view) && view.page === 1
  if (selection?.rows.length === 0 && !plain) notFound()

  return (
    <Shell
      lang={lang}
      path="~/life/anime.md"
      files={explorerFiles(lang, "anime")}
      status={{ branch: "main", type: "markdown", locale: LOCALE_LABEL[lang] }}
      langSwitch={<LangSwitch lang={lang} path={animeViewPath(view)} />}
    >
      <EditorPane
        lang={lang}
        path={animeViewPath(view)}
        className="flex flex-col gap-5"
      >
        <ProseTitle>{t.anime}</ProseTitle>
        <div className="text-label">
          <Tok c>{`// ${t.animeSource}`}</Tok>
        </div>
        {entries === null || selection === null ? (
          <p className="m-0 border-t border-frame pt-5 text-label text-muted">
            {t.animeUnavailable}
          </p>
        ) : (
          <AnimeList
            lang={lang}
            view={view}
            entries={entries}
            selection={selection}
            labels={{
              show: t.animeShow,
              status: t.animeStatus,
              sort: t.animeSort,
              all: t.all,
              kinds: { anime: t.animeKind, manga: t.mangaKind },
              statuses: {
                watching: t.watching,
                reading: t.reading,
                completed: t.completed,
                on_hold: t.onHold,
                dropped: t.dropped,
              },
              sorts: {
                updated: t.sortUpdated,
                score: t.sortScore,
                status: t.sortStatus,
                progress: t.sortProgress,
              },
              progress: { anime: t.episodes, manga: t.chapters },
              shown: t.animeShown,
              nothing: t.animeNothing,
              pages: t.pages,
              previous: t.previous,
              next: t.next,
            }}
          />
        )}
      </EditorPane>
    </Shell>
  )
}
