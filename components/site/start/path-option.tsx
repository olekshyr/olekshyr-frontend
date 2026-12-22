import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import type { StartSuggestion } from "./start-suggestions"

/** One suggestion of the `path` design: a name and the address of its file. */
export function PathOption({
  suggestion: { entry, kind, marks, tags },
  selected,
  reopenTab,
  delay,
  ...props
}: {
  suggestion: StartSuggestion
  selected: boolean
  /** `Reopen {name}` */
  reopenTab: string
  /** ms until it appears; without it the row is there at once */
  delay?: number
} & ComponentProps<"div">) {
  const [before, after] =
    kind === "reopen" ? reopenTab.split("{name}") : ["", ""]

  return (
    <div
      {...props}
      style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
      className={cn(
        "flex min-h-13 cursor-pointer items-center gap-4 rounded-[16px] pr-5 pl-6 font-sans transition-colors max-sm:min-h-15 max-sm:flex-col max-sm:items-stretch max-sm:justify-center max-sm:gap-0.75 max-sm:px-4.5 max-sm:py-2",
        delay !== undefined && "path-rise",
        selected && "bg-path-pick"
      )}
    >
      <span className="min-w-0 truncate text-[17px] leading-[1.3] font-medium text-foreground sm:flex-1">
        {before && <span className="font-normal text-muted">{before}</span>}
        {entry.label}
        {after && <span className="font-normal text-muted">{after}</span>}
      </span>
      <span
        className={cn(
          "truncate font-mono text-caption sm:max-w-[50%] sm:flex-none",
          selected ? "text-accent" : "text-muted"
        )}
      >
        {/* a post found by its tag says so */}
        {tags.length > 0 && marks.length === 0
          ? tags.map((tag) => `#${tag}`).join(" ")
          : `~/${entry.file}`}
      </span>
    </div>
  )
}
