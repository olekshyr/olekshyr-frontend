import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DEFAULT_ANIME_VIEW } from "@/lib/anime-view"
import { hasLocale } from "@/lib/i18n"

import {
  AnimeListPage,
  animeListMetadata,
} from "./_components/anime-list-page"

type Props = PageProps<"/[lang]/life/anime">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  return hasLocale(lang) ? animeListMetadata(lang, DEFAULT_ANIME_VIEW) : {}
}

/** The first page of the list. Other views: `[...view]/page.tsx`. */
export default async function Anime({ params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return <AnimeListPage lang={lang} view={DEFAULT_ANIME_VIEW} />
}
