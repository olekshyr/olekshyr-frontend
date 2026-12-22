"use client"

import type { RefObject } from "react"

import { SITE_URL, localePath, type Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { StartIcon } from "./start-icon"
import { StartOption } from "./start-option"
import type { StartLabels } from "./start-view"
import type { StartSearch } from "./use-start-search"

const HOST = SITE_URL.replace(/^https?:\/\//, "")

/** The `glass` design: a chat-like box over a glow, and rows with icons. */
export function StartGlass({
  lang,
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
  const { query, typed, suggestions, chosen } = search
  const [before, after] = labels.nothingMatches.split("{query}")

  return (
    <>
      <div className="start-field w-full max-w-170 flex-none">
        <div className="start-box">
          {/* the letters are 25px tall (22px on phones): in a line of the other
              parity, the field and the text behind it round half a pixel
              differently */}
          <label className="relative mx-6 block h-16 cursor-text font-sans text-[20px] leading-[57px] max-sm:mx-5 max-sm:h-15 max-sm:text-[18px] max-sm:leading-13">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden pt-[7px] max-sm:pt-2 whitespace-pre text-muted"
            >
              <span className="invisible">{query}</span>
              {search.completion}
            </span>
            <input
              ref={inputRef}
              {...search.inputProps}
              className="absolute inset-0 size-full border-0 bg-transparent p-0 pt-[7px] max-sm:pt-2 text-foreground caret-accent outline-none placeholder:text-muted placeholder:opacity-100"
            />
          </label>
          <div className="flex items-center gap-3 pr-3 pb-3 pl-6 max-sm:pr-2.5 max-sm:pb-2.5 max-sm:pl-5">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-muted",
                chosen ? "font-mono text-[13.5px]" : "font-sans text-[15px]"
              )}
            >
              {chosen ? (
                <>
                  {HOST}
                  <span className="text-secondary">
                    {localePath(lang, chosen.entry.path).replace(/^\/$/, "")}
                  </span>
                </>
              ) : (
                labels.startHint
              )}
            </span>
            <button
              type="button"
              aria-label={labels.open}
              disabled={!chosen}
              onClick={() => search.open()}
              className="grid size-10.5 flex-none cursor-pointer place-items-center rounded-[13px] bg-accent text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-default disabled:bg-pick disabled:text-muted"
            >
              <StartIcon name="go" className="size-4.75" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5.5 w-full max-w-170 flex-none px-1.5 max-sm:mt-4 max-sm:px-0">
        <div {...search.listProps}>
          {suggestions.map((suggestion, i) => (
            <StartOption
              key={suggestion.entry.file}
              suggestion={suggestion}
              selected={i === search.selected}
              labels={labels}
              {...search.optionProps(i)}
            />
          ))}
        </div>
        <div role="status" className="px-4.5 font-sans text-body text-muted">
          {typed && suggestions.length === 0 && (
            <div className="py-3">
              <p className="m-0 text-secondary">
                {before}
                <b className="font-semibold break-words text-foreground">
                  {query.trim()}
                </b>
                {after}
              </p>
              <p className="m-0">{labels.tryOther}</p>
            </div>
          )}
          {postsFailed && <p className="m-0 py-3">{labels.postsFailed}</p>}
        </div>
      </div>
    </>
  )
}
