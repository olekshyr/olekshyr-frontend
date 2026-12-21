import type { ReactNode } from "react"

import { toggleVariants } from "@/components/ui/toggle-variants"
import { cn } from "@/lib/utils"

/** A toggle button in a group of filters. */
export function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      data-state={on ? "on" : "off"}
      onClick={onClick}
      className={cn(toggleVariants(), "font-mono")}
    >
      {children}
    </button>
  )
}
