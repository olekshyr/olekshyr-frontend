"use client"

import type { RefObject } from "react"

import type { getDictionary } from "@/lib/dictionary"
import type { StartEntry } from "@/lib/start-search"
import { cn } from "@/lib/utils"

import { useTabs } from "../open-tabs-store"
import { startsQuit } from "./quit-command"
import { StartField } from "./start-field"
import { StartOption } from "./start-option"
import { suggest } from "./start-suggestions"
import { useStartSearch } from "./use-start-search"

export type StartLabels = Pick<
  ReturnType<typeof getDictionary>,
  | "whereTo"
  | "suggestions"
  | "reopenTab"
  | "readLatest"
  | "nothingMatches"
  | "postsFailed"
  | "menuHint"
  | "menuHintTyped"
  | "quitSite"
>

/**
 * A command line that takes you to a page, with a menu under it. It fills the
 * empty editor, and the whole window when opened over a page.
 */
export function StartView({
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
  const tabs = useTabs()
  const quitting = startsQuit(query)
  const search = useStartSearch({
    suggestions: quitting ? [] : suggest(query, pages, posts, tabs),
    query,
    onQuery,
    onOpen,
    labels,
  })
  const { typed, suggestions, selected } = search

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) onBackground?.()
      }}
      className={cn(
        "flex w-full flex-col overflow-x-hidden overflow-y-auto px-6 pt-4 pb-5 font-mono text-code [scrollbar-width:none] max-sm:px-4",
        className
      )}
    >
      <StartField search={search} inputRef={inputRef} />
      <div {...search.listProps} className="mt-3 flex-none">
        {suggestions.map((suggestion, i) => (
          <StartOption
            key={suggestion.entry.file}
            suggestion={suggestion}
            selected={i === selected}
            labels={labels}
            {...search.optionProps(i)}
          />
        ))}
      </div>
      <div role="status" className="flex-none pl-[2ch] text-secondary">
        {typed && !quitting && suggestions.length === 0 && (
          <p className="m-0 break-words">
            {labels.nothingMatches.replace("{query}", query.trim())}
          </p>
        )}
        {postsFailed && (
          <p className="m-0 text-syntax-number">{labels.postsFailed}</p>
        )}
      </div>
      <p className="m-0 mt-3 flex-none pl-[2ch] text-muted pointer-coarse:hidden">
        <span className="text-caption">
          {typed ? labels.menuHintTyped : labels.menuHint}
        </span>
      </p>
    </div>
  )
}
