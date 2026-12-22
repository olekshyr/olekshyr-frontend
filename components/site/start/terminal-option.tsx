import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { Marked } from "./marked"
import type { StartSuggestion } from "./start-suggestions"
import type { StartLabels } from "./start-view"

/** One line of the terminal menu: a pointer, a name and its file. */
export function TerminalOption({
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

  // nothing in the name shows why it was found
  const byTag = tags.length > 0 && marks.length === 0

  return (
    <div
      {...props}
      className={cn(
        // to the edges of the window, like the current line of an editor
        "-mx-6 grid min-h-8.5 cursor-pointer grid-cols-[1ch_minmax(0,60ch)_minmax(26ch,1fr)] items-center gap-x-[1ch] px-6 max-sm:-mx-4 max-sm:px-4 max-sm:grid-cols-[1ch_minmax(0,1fr)] pointer-coarse:min-h-11",
        selected ? "bg-path-pick text-foreground" : "text-secondary"
      )}
    >
      <span aria-hidden="true" className="text-accent">
        {selected ? ">" : ""}
      </span>
      {/* phones have the room to tell two long titles apart */}
      <span className="truncate max-sm:py-2 max-sm:whitespace-normal">
        <Marked text={name} marks={marks} className="text-accent" />
      </span>
      <span
        className={cn(
          "truncate",
          byTag ? "max-sm:col-start-2 max-sm:-mt-2 max-sm:pb-2" : "max-sm:hidden",
          selected ? "text-accent" : "text-muted"
        )}
      >
        {byTag
          ? tags.map((tag) => `#${tag}`).join(" ")
          : `~/${entry.file}`}
      </span>
    </div>
  )
}
