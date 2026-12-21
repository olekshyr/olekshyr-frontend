import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { HomeBelow } from "@/components/site/home-below"
import { HomeFrame } from "@/components/site/home-frame"
import { HomePhoto } from "@/components/site/home-photo"
import { explorerFiles } from "@/components/site/site-files"
import { hasLocale, localeAlternates } from "@/lib/i18n"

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

  return (
    <HomeFrame
      lang={lang}
      files={explorerFiles(lang, "home")}
      below={<HomeBelow lang={lang} />}
      aside={<HomePhoto />}
    />
  )
}
