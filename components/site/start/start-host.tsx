"use client"

import { useRouter } from "next/navigation"
import { Dialog } from "radix-ui"
import { useEffect, useRef, useState } from "react"

import { closeCurrent } from "@/lib/editor-tabs"
import { localePath, type Locale } from "@/lib/i18n"
import type { StartEntry } from "@/lib/start-search"

import { CrossIcon } from "../cross-icon"
import { getTabs, setTabs } from "../open-tabs-store"
import { hotkeyOf, letterOf } from "./hotkeys"
import { getLook, syncLook } from "./start-look-store"
import { loadPosts, usePosts } from "./start-posts-store"
import {
  isStartOpen,
  setStartOpen,
  showStart,
  useStartOpen,
} from "./start-store"
import { StartView, type StartLabels } from "./start-view"
import { useAboveKeyboard } from "./use-above-keyboard"

/** The start view over the page, and the site's hotkeys. Once, in the layout. */
export function StartHost({
  lang,
  pages,
  labels,
}: {
  lang: Locale
  pages: StartEntry[]
  labels: StartLabels & { title: string; close: string }
}) {
  const router = useRouter()
  const open = useStartOpen()
  const posts = usePosts(lang)
  const [query, setQuery] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const focusBefore = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const go = (path: string) => router.push(localePath(lang, path))

    const onKeyDown = (event: KeyboardEvent) => {
      // a hotkey may follow, and with it the need for the posts
      if (["Control", "Meta", "Alt"].includes(event.key)) void loadPosts(lang)

      const hotkey = hotkeyOf(event)
      if (!hotkey) return
      // but for `glass`, Ctrl+P is left to the one page people print
      if (
        hotkey === "start" &&
        letterOf(event) === "p" &&
        getLook() !== "glass" &&
        getTabs().active === "resume.md"
      )
        return
      // also when nothing happens: the browser has its own Ctrl+P and Alt+H
      event.preventDefault()
      if (event.repeat) return
      if (hotkey === "start") {
        if (isStartOpen()) setStartOpen(false)
        else showStart()
        return
      }
      if (isStartOpen()) setStartOpen(false)

      if (hotkey === "home") go("/")
      if (hotkey === "latest")
        void loadPosts(lang).then(([latest]) => latest && go(latest.path))
      if (hotkey === "reopen") {
        const last = getTabs().closed.at(-1)
        if (last) go(last.path)
      }
      if (hotkey === "close") {
        const { state, goTo } = closeCurrent(getTabs())
        setTabs(state)
        if (goTo !== null) go(goTo)
      }
    }
    addEventListener("keydown", onKeyDown)
    return () => removeEventListener("keydown", onKeyDown)
  }, [lang, router])

  useEffect(syncLook, [])

  const aboveKeyboard = useAboveKeyboard()

  useEffect(() => {
    if (open) void loadPosts(lang)
  }, [open, lang])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setStartOpen(next)
        if (!next) setQuery("")
      }}
    >
      <Dialog.Portal>
        <Dialog.Content
          ref={aboveKeyboard}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            focusBefore.current = document.activeElement as HTMLElement | null
            input.current?.focus()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            focusBefore.current?.focus({ preventScroll: true })
          }}
          // the first Escape clears the field, the next one closes
          onEscapeKeyDown={(event) => {
            if (event.isComposing || query) event.preventDefault()
          }}
          className="start-over fixed inset-0 z-50 flex bg-background outline-none path:bg-background/95 path:backdrop-blur-xl terminal:animate-none"
        >
          <Dialog.Title className="sr-only">{labels.title}</Dialog.Title>
          <StartView
            lang={lang}
            pages={pages}
            posts={posts.entries}
            postsFailed={posts.failed}
            labels={labels}
            query={query}
            onQuery={setQuery}
            onOpen={(path) => {
              setStartOpen(false)
              router.push(localePath(lang, path))
            }}
            onBackground={() => setStartOpen(false)}
            inputRef={input}
          />
          <Dialog.Close
            aria-label={labels.close}
            className="absolute top-4.5 right-6 grid size-11 cursor-pointer place-items-center rounded-[13px] text-muted hover:bg-pick hover:text-foreground max-sm:top-3 max-sm:right-3 terminal:top-5 terminal:rounded-none max-sm:terminal:right-4 path:rounded-full path:border path:border-frame path:text-secondary path:hover:border-accent path:hover:bg-transparent path:hover:text-accent"
          >
            <CrossIcon className="size-3.5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
