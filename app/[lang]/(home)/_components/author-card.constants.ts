import type { Locale } from "@/lib/i18n"
import { HEADLINE } from "@/lib/resume"

export const ROLE: Record<Locale, string> = {
  en: "Frontend engineer who also does the backend.",
  // the wording of the resume, so the two do not drift apart
  uk: HEADLINE.uk,
  ja: "バックエンドも手がけるフロントエンドエンジニア。",
}
