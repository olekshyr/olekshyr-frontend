"use client"

import type { RefObject } from "react"

import type { Locale } from "@/lib/i18n"

import type { StartLabels } from "./start-view"
import { TerminalField } from "./terminal-field"
import { TerminalOption } from "./terminal-option"
import type { StartSearch } from "./use-start-search"

/** The `terminal` design: a full-screen command line with a menu under it. */
export function StartTerminal({
  search,
  labels,
  postsFailed,
  inputRef,
}: {
  lang: Locale
  search: StartSearch
  labels: StartLabels
  postsFailed: boolean
  inputRef: RefObject<HTMLInputElement | null>
}) {
  const { query, typed, suggestions, selected } = search

  return (
    <div className="w-full flex-none font-mono text-code">
      <TerminalField search={search} inputRef={inputRef} />
      <div {...search.listProps} className="mt-3">
        {suggestions.map((suggestion, i) => (
          <TerminalOption
            key={suggestion.entry.file}
            suggestion={suggestion}
            selected={i === selected}
            labels={labels}
            {...search.optionProps(i)}
          />
        ))}
      </div>
      <div role="status" className="pl-[2ch] text-secondary">
        {typed && suggestions.length === 0 && (
          <p className="m-0 break-words">
            {labels.nothingMatches.replace("{query}", query.trim())}
          </p>
        )}
        {postsFailed && (
          <p className="m-0 text-syntax-number">{labels.postsFailed}</p>
        )}
      </div>
      <p className="m-0 mt-3 pl-[2ch] text-muted pointer-coarse:hidden">
        <span className="text-caption">
          {typed ? labels.menuHintTyped : labels.menuHint}
        </span>
      </p>
    </div>
  )
}
