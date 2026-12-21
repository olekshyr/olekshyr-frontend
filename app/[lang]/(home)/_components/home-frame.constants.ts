import type { Locale } from "@/lib/i18n"

export const COPY: Record<
  Locale,
  { lc: string; h1: string; p: string; cta: string }
> = {
  en: {
    lc: "en",
    h1: "Frontend first. Full stack when it counts.",
    p: "Notes, projects and a CV.",
    cta: "read the blog",
  },
  uk: {
    lc: "uk",
    h1: "Спершу фронтенд. Повний стек, коли потрібно.",
    p: "Нотатки, проєкти та резюме.",
    cta: "читати блог",
  },
  ja: {
    lc: "ja",
    h1: "まずフロントエンド。必要ならフルスタック。",
    p: "ノート、プロジェクト、履歴書。",
    cta: "ブログを読む",
  },
}

/** A no-break space, for code indentation. */
export const SP = "\u00a0"
