import Link from "next/link"
import type { ReactNode } from "react"

import { Tok } from "@/components/site/code-block"
import { CodeLine } from "@/components/site/code-line"
import type { ExplorerItemProps } from "@/components/site/explorer-item"
import { LangSwitch } from "@/components/site/lang-switch"
import { LineNo } from "@/components/site/line-no"
import { Shell } from "@/components/site/shell"
import { TabBar } from "@/components/site/tab-bar"
import { LOCALE_LABEL, localePath, type Locale } from "@/lib/i18n"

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
  /** the split pane */
  aside: ReactNode
}) {
  const t = COPY[lang]

  return (
    <Shell
      lang={lang}
      path="~/home.tsx"
      files={files}
      status={{ branch: "main", type: "tsx", locale: LOCALE_LABEL[lang] }}
      langSwitch={<LangSwitch lang={lang} path="/" />}
    >
      <div className="flex flex-1 flex-wrap items-stretch lg:min-h-0 lg:flex-nowrap">
        <div className="@container flex min-w-0 flex-[1_1_560px] flex-col lg:min-h-0">
          <TabBar name="home.tsx" />
          <div className="px-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto pt-8 pb-14 text-[19px] leading-[1.9] @xl:pt-12 @xl:pr-12 @xl:pl-10">
            <div className="text-code-hero">
              <CodeLine n={1} className="whitespace-pre-wrap">
                <Tok k>export default function</Tok> <Tok t>Home</Tok>() {"{"}
              </CodeLine>
              <CodeLine n={2} className="whitespace-pre-wrap">
                {SP + SP}
                <Tok k>return</Tok> (
              </CodeLine>
              <CodeLine n={3} className="whitespace-pre-wrap">
                {SP + SP + SP + SP}&lt;<Tok t>main</Tok> <Tok n>lang</Tok>=
                <Tok s>&quot;{t.lc}&quot;</Tok>&gt;
              </CodeLine>
              <CodeLine n={4} className="pl-8 @xl:pl-18">
                <h1 className="m-0 text-[32px] leading-[1.15] font-bold tracking-[-0.02em] text-balance @xl:text-[42px]">
                  {t.h1}
                </h1>
              </CodeLine>
              <CodeLine n={5} className="pl-6 @xl:pl-12">
                &lt;<Tok t>p</Tok>&gt;
                <span className="text-secondary">{t.p}</span>&lt;/
                <Tok t>p</Tok>&gt;
              </CodeLine>
              <CodeLine n={6} className="pl-6 @xl:pl-12">
                &lt;<Tok t>Link</Tok> <Tok n>href</Tok>=<Tok s>&quot;/blog&quot;</Tok>
                &gt;
                <Link
                  href={localePath(lang, "/blog")}
                  className="text-accent underline underline-offset-6 hover:text-accent-hover"
                >
                  {t.cta}
                </Link>
                &lt;/<Tok t>Link</Tok>&gt;
              </CodeLine>
              <CodeLine n={7} className="whitespace-pre-wrap">
                {SP + SP + SP + SP}&lt;/<Tok t>main</Tok>&gt;
              </CodeLine>
              <CodeLine n={8} className="whitespace-pre-wrap">{SP + SP})</CodeLine>
              <CodeLine n={9}>{"}"}</CodeLine>
            </div>
            <div className="mt-6 flex gap-5 px-2">
              <LineNo n={10} />
              <Tok c>{"// below the fold"}</Tok>
            </div>
            {below}
          </div>
        </div>
        {aside}
      </div>
    </Shell>
  )
}
