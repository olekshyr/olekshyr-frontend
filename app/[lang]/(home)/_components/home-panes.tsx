"use client"

import { useState, type ReactNode } from "react"

import { TAB_OFF, TAB_ON } from "@/components/site/tab-bar.constants"
import { cn } from "@/lib/utils"

import { HOME_TABS } from "./home-panes.constants"

/**
 * The code and the photo: side by side on a desktop, two tabs of one pane
 * where there is no room for a split.
 */
export function HomePanes({
  code,
  photo,
}: {
  code: ReactNode
  photo: ReactNode
}) {
  const [open, setOpen] = useState<(typeof HOME_TABS)[number]>("home.tsx")

  return (
    <div className="flex flex-1 flex-col items-stretch lg:min-h-0 lg:flex-row">
      <div className="flex border-b border-line bg-raised lg:hidden">
        {HOME_TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === open}
            onClick={() => setOpen(name)}
            className={cn("cursor-pointer", name === open ? TAB_ON : TAB_OFF)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className={cn(
          "@container flex min-w-0 flex-1 flex-col lg:min-h-0",
          open !== "home.tsx" && "max-lg:hidden"
        )}
      >
        {code}
      </div>
      <div
        className={cn(
          "flex flex-1 lg:contents",
          open !== "photo.jpg" && "max-lg:hidden"
        )}
      >
        {photo}
      </div>
    </div>
  )
}
