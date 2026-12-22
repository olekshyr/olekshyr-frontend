import type { Metadata } from "next"
import { notFound } from "next/navigation"

import {
  DEFAULT_ANIME_VIEW,
  parseAnimeView,
  selectAnime,
} from "@/lib/anime-view"
import { hasLocale } from "@/lib/i18n"
import { getAnimeList } from "@/lib/mal"

import {
  AnimeListPage,
  animeListMetadata,
} from "../_components/anime-list-page"

type Props = PageProps<"/[lang]/life/anime/[...view]">

/**
 * The whole page depends on the URL and a wrong URL must answer 404, which a
 * streamed page cannot, so it renders in one piece (no shared App Shell).
 */
export const instant = false

/** A view that was not prerendered waits for its complete page, or its 404. */
export const ensureStatic = "navigation"

/**
 * Prerender the pages of the plain list; filtered and sorted views render on
 * demand. Cache Components needs at least one entry, so a one-page list gives
 * page 2, which is a 404.
 */
export async function generateStaticParams({
  params,
}: {
  params: { lang: string }
}) {
  const entries = hasLocale(params.lang) ? await getAnimeList(params.lang) : null
  const { totalPages } = selectAnime(entries ?? [], DEFAULT_ANIME_VIEW)
  return Array.from({ length: Math.max(totalPages - 1, 1) }, (_, i) => ({
    view: ["page", String(i + 2)],
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, view: segments } = await params
  const view = parseAnimeView(segments)
  return hasLocale(lang) && view ? animeListMetadata(lang, view) : {}
}

/** Every view but the first page of the plain list; see lib/anime-view.ts. */
export default async function AnimeViewPage({ params }: Props) {
  const { lang, view: segments } = await params
  const view = parseAnimeView(segments)
  if (!hasLocale(lang) || !view) notFound()
  return <AnimeListPage lang={lang} view={view} />
}
