"use client"

import { Dialog } from "radix-ui"
import { useRef, useState, type MouseEvent, type ReactNode } from "react"

import { BAR, MENU_BUTTON } from "./files-menu.constants"

export type FilesMenuLabels = {
  files: string
  close: string
  explorer: string
  language: string
  theme: string
  changeLanguage: string
}

/**
 * The top bar of a phone. The explorer and the switches do not fit beside the
 * page there, so they open over it, full screen.
 */
export function FilesMenu({
  branch,
  locale,
  labels,
  files,
  langSwitch,
  themeSwitch,
}: {
  branch: string
  /** the current language's code, e.g. `EN` */
  locale: string
  labels: FilesMenuLabels
  /** the explorer's rows */
  files: ReactNode
  langSwitch: ReactNode
  themeSwitch: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const language = useRef<HTMLDivElement>(null)
  const toLanguage = useRef(false)

  const show = (next: boolean) => {
    toLanguage.current = false
    setOpen(next)
  }

  // the menu can outlive a navigation, so following a link closes it
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false)
  }

  const brand = (
    <div>
      <span className="text-accent">olekshyr</span>.dev
    </div>
  )

  return (
    <Dialog.Root open={open} onOpenChange={show}>
      <div className={BAR}>
        <Dialog.Trigger className={`${MENU_BUTTON} border-frame text-foreground`}>
          {labels.files}
        </Dialog.Trigger>
        {brand}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`${locale}. ${labels.changeLanguage}`}
          onClick={() => {
            toLanguage.current = true
            setOpen(true)
          }}
          className={`${MENU_BUTTON} min-w-14 border-accent bg-accent font-bold text-on-accent`}
        >
          {locale}
        </button>
      </div>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnLink}
          onOpenAutoFocus={(event) => {
            if (!toLanguage.current) return
            event.preventDefault()
            language.current?.querySelector<HTMLElement>("[aria-current]")?.focus()
          }}
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-background text-label text-foreground"
        >
          <div className={BAR}>
            <Dialog.Close
              className={`${MENU_BUTTON} border-accent bg-selected text-accent`}
            >
              {labels.close}
            </Dialog.Close>
            {brand}
            <span className="min-w-14" />
          </div>
          <nav
            aria-label="Files"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain py-3"
          >
            <Dialog.Title className="m-0 px-5 pb-2 text-caption text-muted">
              {labels.explorer}
            </Dialog.Title>
            {files}
          </nav>
          <div className="flex flex-none flex-col gap-2.5 border-t border-line px-5 py-4 text-caption text-muted">
            <div>{labels.language}</div>
            <div ref={language}>{langSwitch}</div>
            <div>{labels.theme}</div>
            {themeSwitch}
          </div>
          <div className="flex min-h-8 flex-none items-center justify-between bg-accent px-4 text-[12px] font-medium text-on-accent">
            <span>{branch}</span>
            <span>UTF-8 | {locale}</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
