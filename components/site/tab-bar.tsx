import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { TAB_OFF, TAB_ON } from "./tab-bar.constants"

/** Another open tab: just its name, or a link to its page. */
export type InactiveTab = string | { name: string; href: string }

/** Editor tab strip for the open file. */
export function TabBar({
  name,
  inactive = [],
  className,
  children,
}: {
  name: ReactNode
  /** other open tabs, shown before it and not selected */
  inactive?: InactiveTab[]
  className?: string
  /** optional trailing content, e.g. a pane label */
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-b border-line bg-raised",
        className
      )}
    >
      <div className="flex min-w-0 overflow-x-auto">
        {inactive.map((tab) =>
          typeof tab === "string" ? (
            <span key={tab} className={TAB_OFF}>
              {tab}
            </span>
          ) : (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(TAB_OFF, "no-underline hover:text-foreground")}
            >
              {tab.name}
            </Link>
          )
        )}
        <span className={TAB_ON}>{name}</span>
      </div>
      {children}
    </div>
  )
}
