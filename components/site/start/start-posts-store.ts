import { useSyncExternalStore } from "react"

import type { Locale } from "@/lib/i18n"
import type { StartEntry } from "@/lib/start-search"

/** The posts of each language, fetched once, when they are first needed. */

type Posts = { entries: StartEntry[]; failed: boolean }

const NONE: Posts = { entries: [], failed: false }
const FAILED: Posts = { entries: [], failed: true }

const loaded = new Map<Locale, Posts>()
const loading = new Map<Locale, Promise<StartEntry[]>>()
const listeners = new Set<() => void>()

function store(lang: Locale, posts: Posts) {
  loaded.set(lang, posts)
  listeners.forEach((listener) => listener())
}

/** Resolves to nothing when the posts cannot be loaded; the next call retries. */
export function loadPosts(lang: Locale): Promise<StartEntry[]> {
  const running = loading.get(lang)
  if (running) return running
  const request = fetch(`/api/posts/${lang}`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`GET /api/posts/${lang}: ${res.status}`)
      const entries = (await res.json()) as StartEntry[]
      store(lang, { entries, failed: false })
      return entries
    })
    .catch(() => {
      loading.delete(lang)
      store(lang, FAILED)
      return []
    })
  loading.set(lang, request)
  return request
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const usePosts = (lang: Locale): Posts =>
  useSyncExternalStore(
    subscribe,
    () => loaded.get(lang) ?? NONE,
    () => NONE
  )

/** For tests. */
export function resetPosts() {
  loaded.clear()
  loading.clear()
}
