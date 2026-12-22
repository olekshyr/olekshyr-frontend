"use client"

import Link from "next/link"
import type { MouseEvent, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { CrossIcon } from "./cross-icon"
import { TAB } from "./open-tabs.constants"

const MIDDLE = 1

/** One tab of the strip: a link to its page and a cross to close it. */
export function OpenTab({
  name,
  folder = "",
  href,
  current,
  closeLabel,
  onClose,
}: {
  name: ReactNode
  /** told apart from another open file of the same name */
  folder?: string
  /** without it the tab is the 404 page, which has no file */
  href?: string
  current: boolean
  closeLabel: string
  onClose: (event: MouseEvent) => void
}) {
  return (
    <div
      data-current={current ? "" : undefined}
      className={cn(TAB.box, current ? TAB.on : TAB.off)}
      // a wheel click would otherwise start scrolling, or open a browser tab
      onMouseDown={(event) => {
        if (event.button === MIDDLE) event.preventDefault()
      }}
      onAuxClick={(event) => {
        if (event.button !== MIDDLE) return
        event.preventDefault()
        onClose(event)
      }}
    >
      {href ? (
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          draggable={false}
          className={TAB.link}
        >
          {name}
          {/* `fillTabs` writes the folder before hydration */}
          <span className={TAB.folder} suppressHydrationWarning>
            {folder}
          </span>
        </Link>
      ) : (
        <span className={TAB.link}>{name}</span>
      )}
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className={cn(TAB.close, !current && TAB.closeOff)}
      >
        <CrossIcon className="size-2.5" />
      </button>
    </div>
  )
}
