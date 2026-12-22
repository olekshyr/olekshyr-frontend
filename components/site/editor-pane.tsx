import type { ReactNode } from "react"

import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { OpenTabs } from "./open-tabs"

/**
 * The open file: the tab strip over the only scrolling area of the frame, with
 * an optional second pane (outline, split view) to its right.
 */
export function EditorPane({
  lang,
  path,
  lost,
  aside,
  className,
  children,
}: {
  lang: Locale
  /** the page's URL without its locale; its file gets the active tab */
  path?: string
  /** the tab of a page that does not exist, instead of `path` */
  lost?: ReactNode
  aside?: ReactNode
  className?: string
  children: ReactNode
}) {
  const { openFiles, closeTab, searchTitle } = getDictionary(lang)
  return (
    <div className="flex flex-1 flex-wrap items-stretch lg:min-h-0 lg:flex-nowrap">
      <div className="@container flex min-w-0 flex-[1_1_560px] flex-col lg:min-h-0">
        <OpenTabs
          lang={lang}
          path={path}
          lost={lost}
          labels={{ openFiles, closeTab, searchTitle }}
        />
        <div
          className={cn(
            "p-4 max-sm:py-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto @xl:p-10",
            className
          )}
        >
          {children}
        </div>
      </div>
      {aside}
    </div>
  )
}
