import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { LineNo } from "./line-no"

/**
 * A code line with its number. The number belongs to the line, so it stays
 * beside it when the headline or a narrow pane makes a line taller.
 */
export function CodeLine({
  n,
  className,
  children,
}: {
  n: number
  className?: string
  children: ReactNode
}) {
  return (
    <div className="flex items-baseline gap-6">
      <LineNo n={n} />
      <div className={cn("min-w-0 flex-1", className)}>{children}</div>
    </div>
  )
}
