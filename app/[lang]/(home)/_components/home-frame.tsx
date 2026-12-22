import Link from "next/link"
import type { ReactNode } from "react"

import { Tok } from "@/components/site/code-block"
import { CodeLine } from "@/components/site/code-line"
import type { ExplorerItemProps } from "@/components/site/explorer-item"
import { LangSwitch } from "@/components/site/lang-switch"
import { LineNo } from "@/components/site/line-no"
import { OpenTabs } from "@/components/site/open-tabs"
import { Shell } from "@/components/site/shell"
import { getDictionary } from "@/lib/dictionary"
import { LOCALE_LABEL, localePath, type Locale } from "@/lib/i18n"

import { AuthorCard } from "./author-card"
import { HeroIntro } from "./hero-intro"
import { COPY, SP } from "./home-frame.constants"

/**
 * The home page frame: the shell plus the headline block in the page's locale.
 * Everything below the fold and the split pane arrive as slots.
 */
export function HomeFrame({
  lang,
  files,
  below,
  aside,
}: {
  lang: Locale
  files: ExplorerItemProps[]
  /** content under the headline, from `// below the fold` onwards */
  below: ReactNode
  /** the split pane, from lg up */
  aside: ReactNode
}) {
  const t = COPY[lang]
  const { openFiles, closeTab, searchTitle } = getDictionary(lang)

  return (
    <>
      <Shell
        lang={lang}
        path="~/home.tsx"
        files={files}
        status={{ branch: "main", type: "tsx", locale: LOCALE_LABEL[lang] }}
        langSwitch={<LangSwitch lang={lang} path="/" />}
      >
        <div className="flex flex-1 items-stretch lg:min-h-0">
          <div className="@container flex min-w-0 flex-1 flex-col lg:min-h-0">
            <OpenTabs
              lang={lang}
              path="/"
              labels={{ openFiles, closeTab, searchTitle }}
            />
            <div className="px-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto pt-8 pb-14 text-[19px] leading-[1.9] max-sm:pt-7 max-sm:pb-6 @xl:pt-12 @xl:pr-12 @xl:pl-10">
              <div className="relative">
                <div className="text-code-hero max-sm:leading-[1.85]">
                  <CodeLine n={1} className="whitespace-pre-wrap">
                    <Tok k>export default function</Tok> <Tok t>Home</Tok>() {"{"}
                  </CodeLine>
                  <CodeLine n={2} className="whitespace-pre-wrap">
                    {SP + SP}
                    <Tok k>return</Tok> (
                  </CodeLine>
                  <CodeLine n={3} className="whitespace-pre-wrap">
                    {SP + SP}
                    <span className="max-sm:hidden">{SP + SP}</span>&lt;
                    <Tok t>main</Tok>
                    <span className="max-sm:hidden">
                      {" "}
                      <Tok n>lang</Tok>=<Tok s>&quot;{t.lc}&quot;</Tok>
                    </span>
                    &gt;
                  </CodeLine>
                  <CodeLine n={4} className="pl-8 max-sm:my-2 max-sm:pl-6 @xl:pl-18">
                    <h1 className="m-0 text-[32px] leading-[1.15] font-bold tracking-[-0.02em] text-balance max-sm:text-[30px] @xl:text-[42px]">
                      {t.h1}
                    </h1>
                  </CodeLine>
                  <CodeLine n={5} className="pl-6 @xl:pl-12">
                    <span className="max-sm:hidden">
                      &lt;<Tok t>p</Tok>&gt;
                    </span>
                    <span className="text-secondary">{t.p}</span>
                    <span className="max-sm:hidden">
                      &lt;/<Tok t>p</Tok>&gt;
                    </span>
                  </CodeLine>
                  <CodeLine n={6} className="pl-6 @xl:pl-12">
                    <span className="max-sm:hidden">
                      &lt;<Tok t>Link</Tok> <Tok n>href</Tok>=<Tok s>&quot;/blog&quot;</Tok>
                      &gt;
                    </span>
                    <Link
                      href={localePath(lang, "/blog")}
                      className="text-accent underline underline-offset-6 hover:text-accent-hover max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
                    >
                      {t.cta}
                    </Link>
                    <span className="max-sm:hidden">
                      &lt;/<Tok t>Link</Tok>&gt;
                    </span>
                  </CodeLine>
                  <CodeLine n={7} className="whitespace-pre-wrap">
                    {SP + SP}
                    <span className="max-sm:hidden">{SP + SP}</span>&lt;/
                    <Tok t>main</Tok>&gt;
                  </CodeLine>
                  <CodeLine n={8} className="whitespace-pre-wrap">{SP + SP})</CodeLine>
                  <CodeLine n={9}>{"}"}</CodeLine>
                </div>
                {/* HeroIntro fills it before hydration; React leaves the content alone */}
                <div
                  data-intro
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  suppressHydrationWarning
                  dangerouslySetInnerHTML={{ __html: "" }}
                />
              </div>
              <AuthorCard lang={lang} />
              <div className="mt-6 flex gap-5 px-2 max-sm:hidden">
                <LineNo n={10} />
                <Tok c>{"// below the fold"}</Tok>
              </div>
              {below}
            </div>
          </div>
          <div className="hidden lg:contents">{aside}</div>
        </div>
      </Shell>
      <HeroIntro />
    </>
  )
}
