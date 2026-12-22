import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"

import type { StartLabels } from "./start-view"

/** Only the strings the start view needs: they are sent to the browser. */
export function startLabels(lang: Locale): StartLabels {
  const t = getDictionary(lang)
  return {
    open: t.open,
    whereTo: t.whereTo,
    startHint: t.startHint,
    suggestions: t.suggestions,
    reopenTab: t.reopenTab,
    readLatest: t.readLatest,
    openTabNote: t.openTabNote,
    nothingMatches: t.nothingMatches,
    tryOther: t.tryOther,
    noPage: t.noPage,
    clearSearch: t.clearSearch,
    postsFailed: t.postsFailed,
    menuHint: t.menuHint,
    menuHintTyped: t.menuHintTyped,
  }
}
