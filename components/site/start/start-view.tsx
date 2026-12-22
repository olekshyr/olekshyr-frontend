"use client"

import { useEffect, useRef, type RefObject } from "react"

import type { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import type { StartEntry } from "@/lib/start-search"
import { cn } from "@/lib/utils"

import { useTabs } from "../open-tabs-store"
import { LookSwitch } from "./look-switch"
import { StartGlass } from "./start-glass"
import { useLook } from "./start-look-store"
import { StartPath } from "./start-path"
import { suggest, suggestLines, suggestPages } from "./start-suggestions"
import { StartTerminal } from "./start-terminal"
import { useStartSearch } from "./use-start-search"

export type StartLabels = Pick<
  ReturnType<typeof getDictionary>,
  | "open"
  | "whereTo"
  | "startHint"
  | "suggestions"
  | "reopenTab"
  | "readLatest"
  | "openTabNote"
  | "nothingMatches"
  | "tryOther"
  | "noPage"
  | "clearSearch"
  | "postsFailed"
  | "menuHint"
  | "menuHintTyped"
>

const DESIGNS = {
  path: { Design: StartPath, suggestFor: suggestPages },
  glass: { Design: StartGlass, suggestFor: suggest },
  terminal: { Design: StartTerminal, suggestFor: suggestLines },
}

/**
 * A field that takes you to a page, with suggestions below it. It fills the
 * empty editor, and the whole window when opened over a page. Drawn in one of
 * several designs, with a switch between them.
 */
export function StartView({
  lang,
  pages,
  posts,
  postsFailed = false,
  labels,
  query,
  onQuery,
  onOpen,
  onBackground,
  inputRef,
  className,
}: {
  lang: Locale
  pages: StartEntry[]
  /** newest first */
  posts: StartEntry[]
  postsFailed?: boolean
  labels: StartLabels
  query: string
  onQuery: (query: string) => void
  /** gets a locale-less URL */
  onOpen: (path: string) => void
  /** a click beside the field and the suggestions */
  onBackground?: () => void
  inputRef: RefObject<HTMLInputElement | null>
  className?: string
}) {
  const look = useLook()
  const { Design, suggestFor } = DESIGNS[look]
  const tabs = useTabs()
  const search = useStartSearch({
    suggestions: suggestFor(query, pages, posts, tabs),
    query,
    onQuery,
    onOpen,
    completes: look !== "path",
    preselects: look === "terminal",
    labels,
  })

  // each design has its own field: go on typing in the new one
  const lookBefore = useRef(look)
  const lookSwitch = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (lookBefore.current === look) return
    lookBefore.current = look
    if (
      !lookSwitch.current?.contains(document.activeElement) &&
      matchMedia("(hover: hover)").matches
    )
      inputRef.current?.focus({ preventScroll: true })
  }, [look, inputRef])

  return (
    <div
      data-look={look}
      onClick={(event) => {
        if (event.target === event.currentTarget) onBackground?.()
      }}
      className={cn(
        "relative isolate flex w-full flex-col overflow-x-hidden overflow-y-auto px-6 pb-5 [scrollbar-width:none] max-sm:px-4",
        // a terminal fills its window from the top left corner
        look === "terminal"
          ? "pt-4"
          : "items-center pt-[clamp(64px,22vh,240px)] max-sm:pt-20",
        className
      )}
    >
      <Design
        lang={lang}
        search={search}
        labels={labels}
        postsFailed={postsFailed}
        inputRef={inputRef}
      />
      <div className="mt-auto self-end pt-6">
        <LookSwitch ref={lookSwitch} />
      </div>
    </div>
  )
}
