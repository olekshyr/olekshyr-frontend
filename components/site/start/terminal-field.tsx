"use client"

import { useState, type RefObject, type SyntheticEvent } from "react"

import { cn } from "@/lib/utils"

import type { StartSearch } from "./use-start-search"

/** A command line: `>`, the text, a block cursor and room for a close button. */
export function TerminalField({
  search: { query, completion, inputProps },
  inputRef,
}: {
  search: StartSearch
  inputRef: RefObject<HTMLInputElement | null>
}) {
  const placeholder = inputProps.placeholder ?? ""
  const [caret, setCaret] = useState({ at: 0, fits: true })

  const follow = ({ currentTarget }: SyntheticEvent<HTMLInputElement>) => {
    const { selectionStart, selectionEnd, scrollWidth, clientWidth } =
      currentTarget
    setCaret({
      at: selectionStart === selectionEnd ? (selectionEnd ?? 0) : -1,
      fits: scrollWidth <= clientWidth,
    })
  }
  // browsers draw a thin caret; the block stands in for it at the end of the
  // text, where it can be placed without measuring
  const block = caret.at >= query.length && caret.fits
  // what follows the text: its completion, or the placeholder
  const [under = " ", ...rest] = query ? completion : placeholder

  return (
    <label className="group flex cursor-text items-center gap-[1ch] border-y border-control pr-14 font-mono text-[17px] leading-12.5">
      <span aria-hidden="true" className="text-accent">
        &gt;
      </span>
      {/* exactly one line high, so that both texts share a baseline */}
      <span className="relative isolate h-12.5 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden whitespace-pre text-muted"
        >
          <span className="invisible">{query}</span>
          {/* a new element after every change: its blinking starts over, so the
              cursor stays solid while typing */}
          <span
            key={`${query}|${caret.at}`}
            className={cn(block && "group-focus-within:cursor-block")}
          >
            {under}
          </span>
          {rest.join("")}
        </span>
        <input
          ref={inputRef}
          {...inputProps}
          onSelect={follow}
          onInput={follow}
          className={cn(
            "absolute inset-0 size-full border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-transparent",
            block ? "caret-transparent" : "caret-accent"
          )}
        />
      </span>
    </label>
  )
}
