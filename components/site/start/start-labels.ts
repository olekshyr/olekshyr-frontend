import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"

import type { StartLabels } from "./start-view"

/** Only the strings the start view needs: they are sent to the browser. */
export function startLabels(lang: Locale): StartLabels {
  const t = getDictionary(lang)
  return {
    whereTo: t.whereTo,
    suggestions: t.suggestions,
    reopenTab: t.reopenTab,
    readLatest: t.readLatest,
    nothingMatches: t.nothingMatches,
    postsFailed: t.postsFailed,
    menuHint: t.menuHint,
    menuHintTyped: t.menuHintTyped,
    quitSite: t.quitSite,
  }
}
