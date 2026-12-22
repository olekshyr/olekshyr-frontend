"use client"

import type { ReactNode } from "react"

import type { Locale } from "@/lib/i18n"

import { loadPosts } from "./start-posts-store"
import { showStart } from "./start-store"

/** Opens the start view. */
export function StartButton({
  lang,
  label,
  className,
  children,
}: {
  lang: Locale
  /** its name, when the content does not say what it does */
  label?: string
  className?: string
  children: ReactNode
}) {
  // on its way to a click: have the posts ready
  const prepare = () => void loadPosts(lang)
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      title={label}
      onPointerEnter={prepare}
      onFocus={prepare}
      onClick={showStart}
      className={className}
    >
      {children}
    </button>
  )
}
