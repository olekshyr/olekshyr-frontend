"use client"

import type { RefObject } from "react"

import type { Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { PathOption } from "./path-option"
import { StartIcon } from "./start-icon"
import type { StartLabels } from "./start-view"
import type { StartSearch } from "./use-start-search"

/** The `path` design: a `~/` prompt, and rows with the address of each file. */
export function StartPath({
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
  const { typed, suggestions, chosen } = search
  const focus = () => inputRef.current?.focus()

  return (
    <>
      <div className="path-field w-full max-w-160 flex-none">
        <label className="path-box flex h-16 cursor-text items-center gap-3 border border-control pr-3 pl-6 focus-within:border-accent max-sm:h-15 max-sm:pr-2.5 max-sm:pl-4.5">
          <span aria-hidden="true" className="font-mono text-[16px] text-accent">
            ~/
          </span>
          <input
            ref={inputRef}
            {...search.inputProps}
            className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-[19px] text-foreground caret-accent outline-none placeholder:text-muted placeholder:opacity-100 max-sm:text-[17px]"
          />
          <button
            type="button"
            aria-label={labels.open}
            onClick={() => (chosen ? search.open() : focus())}
            className={cn(
              "grid size-10 flex-none cursor-pointer place-items-center rounded-full border transition-colors",
              chosen
                ? "border-accent bg-accent text-on-accent hover:border-accent-hover hover:bg-accent-hover"
                : "border-frame text-muted"
            )}
          >
            <StartIcon name="go" className="size-4.5" />
          </button>
        </label>
      </div>

      <div className="mt-5 w-full max-w-160 flex-none max-sm:mt-3.5">
        <div {...search.listProps} className="flex flex-col gap-0.5">
          {suggestions.map((suggestion, i) => (
            <PathOption
              key={suggestion.entry.file}
              suggestion={suggestion}
              selected={i === search.selected}
              reopenTab={labels.reopenTab}
              // they come in one by one, but never keep a typing visitor waiting
              delay={typed ? undefined : 120 + i * 40}
              {...search.optionProps(i)}
            />
          ))}
        </div>
        <div
          role="status"
          className="px-6 font-sans text-[17px] leading-normal text-secondary max-sm:px-4.5"
        >
          {typed && suggestions.length === 0 && (
            <p className="m-0 py-3">
              {labels.noPage}{" "}
              <button
                type="button"
                onClick={() => {
                  search.change("")
                  focus()
                }}
                className="min-h-11 cursor-pointer px-1 text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                {labels.clearSearch}
              </button>
            </p>
          )}
          {postsFailed && (
            <p className="m-0 py-3 text-body text-muted">{labels.postsFailed}</p>
          )}
        </div>
      </div>
    </>
  )
}
