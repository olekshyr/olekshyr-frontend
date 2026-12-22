import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { TabBar } from "./tab-bar"

/** A second editor group: its own tab, a body and an optional caption row. */
export function SplitPane({
  fileName,
  caption,
  tabbed = false,
  children,
}: {
  fileName: string
  caption?: string
  /** below lg the page shows this pane's tab in its own strip */
  tabbed?: boolean
  children: ReactNode
}) {
  return (
    <aside
      className={cn(
        "flex w-full min-w-0 flex-none flex-col border-t border-frame lg:min-h-0 lg:w-[30vw] lg:max-w-240 lg:min-w-80 lg:overflow-y-auto lg:border-t-0 lg:border-l",
        tabbed && "max-lg:border-t-0"
      )}
    >
      <TabBar name={fileName} className={tabbed ? "max-lg:hidden" : undefined}>
        <span
          aria-hidden="true"
          className="px-4 text-caption text-syntax-comment"
        >
          split
        </span>
      </TabBar>
      <div className="flex flex-1 items-start justify-center bg-raised p-4 sm:p-8">
        {children}
      </div>
      {caption && (
        <div className="border-t border-line px-6 py-2.5 text-caption text-syntax-comment">
          {caption}
        </div>
      )}
    </aside>
  )
}
