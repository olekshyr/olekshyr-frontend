import type { ReactNode } from "react"

/** The tab of a side pane: always there, nothing to switch or close. */
export function TabBar({
  name,
  children,
}: {
  name: string
  /** optional trailing content, e.g. a pane label */
  children?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between border-b border-line bg-raised">
      <span className="inline-flex min-h-12 min-w-0 items-center border-t-2 border-r border-t-accent border-r-line bg-background px-6 text-label whitespace-nowrap text-foreground max-sm:px-4.5">
        {name}
      </span>
      {children}
    </div>
  )
}
