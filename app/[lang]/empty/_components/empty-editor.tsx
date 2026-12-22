"use client"

import { useRouter } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"

import { getTabs, setTabs } from "@/components/site/open-tabs-store"
import { usePosts } from "@/components/site/start/start-posts-store"
import { setStartOnPage } from "@/components/site/start/start-store"
import {
  StartView,
  type StartLabels,
} from "@/components/site/start/start-view"
import { showEmpty } from "@/lib/editor-tabs"
import { localePath, type Locale } from "@/lib/i18n"
import type { StartEntry } from "@/lib/start-search"

/** The editor with no file open: the start view in place of a page. */
export function EmptyEditor({
  lang,
  pages,
  posts,
  labels,
}: {
  lang: Locale
  pages: StartEntry[]
  /** null: the API did not answer when the page was rendered */
  posts: StartEntry[] | null
  labels: StartLabels
}) {
  const router = useRouter()
  const later = usePosts(lang)
  const [query, setQuery] = useState("")
  const input = useRef<HTMLInputElement>(null)

  // Next.js keeps the page and shows it again: start afresh each time
  useLayoutEffect(() => {
    setTabs(showEmpty(getTabs()))
    const focus = () => input.current?.focus({ preventScroll: true })
    // on a touch screen it would open the keyboard over the suggestions
    if (matchMedia("(hover: hover)").matches) focus()
    const undo = setStartOnPage(focus)
    return () => {
      undo()
      setQuery("")
    }
  }, [])

  return (
    <StartView
      lang={lang}
      pages={pages}
      posts={posts ?? later.entries}
      postsFailed={posts === null && later.entries.length === 0}
      labels={labels}
      query={query}
      onQuery={setQuery}
      onOpen={(path) => router.push(localePath(lang, path))}
      inputRef={input}
      className="flex-1 lg:min-h-0"
    />
  )
}
