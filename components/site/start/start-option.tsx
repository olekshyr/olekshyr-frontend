"use client"

import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { Hotkey } from "./hotkey"
import { Marked } from "./marked"
import { StartIcon } from "./start-icon"
import type { StartSuggestion } from "./start-suggestions"
import type { StartLabels } from "./start-view"

/** One suggestion of the `glass` design: an icon, a name and a note. */
export function StartOption({
  suggestion: { entry, kind, marks, tags },
  selected,
  labels,
  ...props
}: {
  suggestion: StartSuggestion
  selected: boolean
  labels: StartLabels
} & ComponentProps<"div">) {
  const name =
    kind === "reopen"
      ? labels.reopenTab.replace("{name}", entry.label)
      : kind === "latest"
        ? labels.readLatest.replace("{title}", entry.label)
        : entry.label

  const note =
    kind === "reopen" ? (
      <Hotkey name="reopen" />
    ) : kind === "latest" ? (
      <Hotkey name="latest" />
    ) : kind === "tab" ? (
      labels.openTabNote
    ) : kind === "page" && entry.path === "/" ? (
      <Hotkey name="home" />
    ) : tags.length > 0 && marks.length === 0 ? (
      <span className="text-syntax-type">
        {tags.map((tag) => `#${tag}`).join(" ")}
      </span>
    ) : (
      (entry.date ?? <span className="max-sm:hidden">{entry.file}</span>)
    )

  return (
    <div
      {...props}
      className={cn(
        "flex h-12.5 cursor-pointer items-center gap-3.5 rounded-[14px] px-4.5 font-sans text-body leading-[1.3] text-secondary max-sm:h-13.5 max-sm:px-3.5",
        selected && "bg-pick text-foreground"
      )}
    >
      <StartIcon
        name={kind === "reopen" ? "back" : entry.icon}
        className={selected ? "text-accent" : "text-muted"}
      />
      <span className="min-w-0 truncate">
        <Marked text={name} marks={marks} />
      </span>
      <span className="ml-auto max-w-[46%] flex-none truncate font-mono text-caption text-muted">
        {note}
      </span>
    </div>
  )
}
