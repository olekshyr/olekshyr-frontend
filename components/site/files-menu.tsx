"use client"

import { Dialog } from "radix-ui"
import { useState, type MouseEvent, type ReactNode } from "react"

import { BAR, MENU_BUTTON } from "./files-menu.constants"

export type FilesMenuLabels = {
  menu: string
  close: string
  explorer: string
  language: string
  theme: string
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
  search,
  langSwitch,
  themeSwitch,
}: {
  branch: string
  /** the current language's code, e.g. `EN` */
  locale: string
  labels: FilesMenuLabels
  /** the explorer's rows */
  files: ReactNode
  /** the button beside the menu's */
  search?: ReactNode
  langSwitch: ReactNode
  themeSwitch: ReactNode
}) {
  const [open, setOpen] = useState(false)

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
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className={BAR}>
        <div className="flex gap-2">
          <Dialog.Trigger
            className={`${MENU_BUTTON} border-frame text-foreground`}
          >
            {labels.menu}
          </Dialog.Trigger>
          {search}
        </div>
        {brand}
      </div>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnLink}
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-background text-label text-foreground"
        >
          <div className={BAR}>
            <Dialog.Close
              className={`${MENU_BUTTON} border-accent bg-selected text-accent`}
            >
              {labels.close}
            </Dialog.Close>
            {brand}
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
          <div className="flex flex-none flex-col gap-2 border-t border-line px-5 pt-3 pb-4 text-caption text-muted">
            <div className="flex items-center">
              <span className="w-22 flex-none">{labels.language}</span>
              {langSwitch}
            </div>
            <div className="flex items-center">
              <span className="w-22 flex-none">{labels.theme}</span>
              {themeSwitch}
            </div>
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
