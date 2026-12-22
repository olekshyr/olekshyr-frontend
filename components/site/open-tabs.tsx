"use client"

import { useRouter } from "next/navigation"
import {
  useLayoutEffect,
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react"

import {
  EMPTY_PATH,
  NO_TABS,
  closeCurrent,
  closeTab,
  folderOf,
  nameOf,
  openFileOf,
  openTab,
  type Closed,
} from "@/lib/editor-tabs"
import { localePath, type Locale } from "@/lib/i18n"

import { fillTabs, revealTab } from "./fill-tabs"
import { OpenTab } from "./open-tab"
import { TAB, TABS_KEY } from "./open-tabs.constants"
import { getTabs, setTabs, useTabs } from "./open-tabs-store"
import { StartButton } from "./start/start-button"

export type OpenTabsLabels = {
  openFiles: string
  /** `Close {name}` */
  closeTab: string
  searchTitle: string
}

/** Every page draws its own strip; this keeps them scrolled alike. */
let scrolled = 0

/**
 * The tabs of the files opened in this visit. The page's own file is always
 * among them, so the strip is right on the server and without JavaScript too.
 */
export function OpenTabs({
  lang,
  path,
  lost,
  labels,
}: {
  lang: Locale
  /** the page's locale-less URL; without it no file is open */
  path?: string
  /** the tab of a page that does not exist */
  lost?: ReactNode
  labels: OpenTabsLabels
}) {
  const router = useRouter()
  const strip = useRef<HTMLElement>(null)
  const stored = useTabs()
  const file = path === undefined ? null : openFileOf(path)

  // a tab closed a moment ago is gone, though its page is still on screen
  const state =
    path !== undefined && file !== null && stored.leaving !== file
      ? openTab(stored, { file, path })
      : stored
  const current = file === null ? null : state.active
  const hydrating = stored === NO_TABS

  // also runs when the page is shown again after Back
  useLayoutEffect(() => {
    if (path !== undefined)
      setTabs(openTab(getTabs(), { file: openFileOf(path), path }))
  }, [path])

  const count = state.tabs.length
  useLayoutEffect(() => {
    const tab = strip.current?.querySelector<HTMLElement>("[data-current]")
    if (!strip.current || !tab) return
    strip.current.scrollLeft = scrolled
    revealTab(strip.current, tab)
  }, [current, count])

  useEffect(() => {
    // the last tab leads there
    if (count <= 1) router.prefetch(localePath(lang, EMPTY_PATH))
  }, [count, lang, router])

  const apply = ({ state: next, goTo }: Closed, event: MouseEvent) => {
    setTabs(next)
    if (goTo !== null) router.push(localePath(lang, goTo))
    // closed from the keyboard: the button that had focus is gone
    else if (event.type === "click" && event.detail === 0)
      strip.current
        ?.querySelector<HTMLElement>("[data-current] a, [data-current] button")
        ?.focus()
  }

  const tab = (of: string, at: string) => (
    <OpenTab
      key={of}
      name={nameOf(of)}
      folder={folderOf(of, state.tabs)}
      href={localePath(lang, at)}
      current={of === current}
      closeLabel={labels.closeTab.replace("{name}", nameOf(of))}
      onClose={(event) => apply(closeTab(getTabs(), of), event)}
    />
  )

  if (count === 0 && !lost) return null

  return (
    <>
      <nav
        ref={strip}
        aria-label={labels.openFiles}
        onScroll={(event) => {
          // a page being hidden reports 0
          if (event.currentTarget.clientWidth > 0)
            scrolled = event.currentTarget.scrollLeft
        }}
        className="relative flex min-w-0 overflow-x-auto border-b border-line bg-raised [scrollbar-width:none]"
      >
        {hydrating && path !== undefined && file !== null ? (
          <>
            <div
              className="contents"
              suppressHydrationWarning
              dangerouslySetInnerHTML={{ __html: "" }}
            />
            {tab(file, path)}
            <div
              className="contents"
              suppressHydrationWarning
              dangerouslySetInnerHTML={{ __html: "" }}
            />
          </>
        ) : (
          state.tabs.map((open) => tab(open.file, open.path))
        )}
        {lost && (
          <OpenTab
            name={lost}
            current
            closeLabel={labels.closeTab.replace("{name}", "404")}
            onClose={(event) => apply(closeCurrent({ ...getTabs(), at: "missing" }), event)}
          />
        )}
        <StartButton
          lang={lang}
          label={labels.searchTitle}
          className="hidden w-12 flex-none cursor-pointer place-items-center font-mono text-[18px] text-secondary outline-offset-[-4px] hover:bg-hover hover:text-accent plain:grid"
        >
          +
        </StartButton>
      </nav>
      {file !== null && (
        <script
          // a data block in the browser, where React would not run it
          type={typeof window === "undefined" ? undefined : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html:
              typeof window === "undefined"
                ? `(${fillTabs})(document.currentScript.previousElementSibling,${revealTab},${JSON.stringify(TABS_KEY)},${JSON.stringify(file).replaceAll("<", "\\u003c")},${JSON.stringify(localePath(lang, "/").replace(/\/$/, ""))},${JSON.stringify(TAB)})`
                : "",
          }}
        />
      )}
    </>
  )
}
