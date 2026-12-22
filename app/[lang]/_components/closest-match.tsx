"use client"

import { localePath, type Locale } from "@/lib/i18n"
import { closestPath, fileOf } from "@/lib/site-paths"

import { SuggestionRow } from "./suggestion-row"
import { useMissingPath } from "./use-missing-path"

/** The existing page whose path is nearest to the requested one, if any. */
export function ClosestMatch({
  lang,
  candidates,
  note,
}: {
  lang: Locale
  /** locale-less paths of pages that exist */
  candidates: string[]
  note: string
}) {
  const match = closestPath(useMissingPath(), candidates)
  if (!match) return null
  return (
    <SuggestionRow
      href={localePath(lang, match)}
      file={fileOf(match)}
      note={note}
    />
  )
}
