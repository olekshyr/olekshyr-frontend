import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { explorerFiles } from "@/components/site/site-files"
import { getPosts } from "@/lib/api"
import { hasLocale, localeAlternates } from "@/lib/i18n"

import { HomeBelow } from "./_components/home-below"
import { HomeFrame } from "./_components/home-frame"
import { HomePhoto } from "./_components/home-photo"
import { latestPostRows } from "./_components/latest-posts"
import { DESCRIPTION } from "./page.constants"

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
  // the home page must not fail with the API: without posts the section goes
  const posts = latestPostRows(await getPosts(lang).catch(() => []))

  return (
    <HomeFrame
      lang={lang}
      files={explorerFiles(lang, "home")}
      below={<HomeBelow lang={lang} posts={posts} />}
      aside={<HomePhoto />}
    />
  )
}
