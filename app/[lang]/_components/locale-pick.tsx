"use client"

import { useParams } from "next/navigation"
import type { ReactNode } from "react"

import { DEFAULT_LOCALE, hasLocale, type Locale } from "@/lib/i18n"

/** Shows the view of the URL's locale. */
export function LocalePick({ views }: { views: Record<Locale, ReactNode> }) {
  const { lang } = useParams<{ lang?: string }>()
  return views[lang && hasLocale(lang) ? lang : DEFAULT_LOCALE]
}
