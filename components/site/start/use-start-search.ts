import {
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react"

import { completionOf } from "@/lib/start-search"

import { isQuit, quitSite } from "./quit-command"
import type { StartSuggestion } from "./start-suggestions"

export type StartSearch = ReturnType<typeof useStartSearch>

/** How the start view behaves; `StartView` draws it. */
export function useStartSearch({
  suggestions,
  query,
  onQuery,
  onOpen,
  labels,
}: {
  suggestions: StartSuggestion[]
  query: string
  onQuery: (query: string) => void
  /** gets a locale-less URL */
  onOpen: (path: string) => void
  labels: { whereTo: string; suggestions: string; quitSite: string }
}) {
  const id = useId()
  const optionId = (i: number) => `${id}-${i}`
  const [selected, setSelected] = useState(0)
  const [composing, setComposing] = useState(false)

  const typed = query.trim() !== ""
  const chosen = suggestions[selected]
  // the rest of the name, which Tab accepts
  const completion = composing ? "" : completionOf(query, chosen?.entry.label)

  const change = (next: string) => {
    onQuery(next)
    // the best match, ready for Enter
    setSelected(0)
  }

  const move = (to: number) => {
    setSelected(to)
    document.getElementById(optionId(to))?.scrollIntoView({ block: "nearest" })
  }

  const open = (path = chosen?.entry.path) => {
    if (path === undefined) return
    change("")
    onOpen(path)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Enter and arrows also work inside a Japanese input method
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const count = suggestions.length
    if (event.key === "ArrowDown" && count > 0) move((selected + 1) % count)
    else if (event.key === "ArrowUp" && count > 0)
      move(selected <= 0 ? count - 1 : selected - 1)
    else if (event.key === "Enter" && isQuit(query)) {
      change("")
      quitSite(labels.quitSite)
    } else if (event.key === "Enter") open()
    else if (event.key === "Tab" && !event.shiftKey && completion && chosen)
      change(chosen.entry.label)
    else if (event.key === "Escape" && query) change("")
    else return
    event.preventDefault()
  }

  const inputProps: ComponentProps<"input"> = {
    type: "text",
    role: "combobox",
    "aria-label": labels.whereTo,
    "aria-autocomplete": "both",
    "aria-expanded": suggestions.length > 0,
    "aria-controls": `${id}-list`,
    "aria-activedescendant": chosen && optionId(selected),
    placeholder: labels.whereTo,
    autoComplete: "off",
    autoCapitalize: "off",
    autoCorrect: "off",
    spellCheck: false,
    enterKeyHint: "go",
    value: query,
    onChange: (event) => change(event.target.value),
    onCompositionStart: () => setComposing(true),
    onCompositionEnd: () => setComposing(false),
    onKeyDown,
  }

  const listProps: ComponentProps<"div"> = {
    id: `${id}-list`,
    role: "listbox",
    "aria-label": labels.suggestions,
    onPointerLeave: () => {
      if (!typed) setSelected(0)
    },
  }

  const optionProps = (i: number): ComponentProps<"div"> => ({
    id: optionId(i),
    role: "option",
    "aria-selected": i === selected,
    // the field keeps the focus
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
    // not `enter`: a list that changes under a resting pointer selects nothing
    onPointerMove: (event: PointerEvent) => {
      if (event.pointerType === "mouse" && (event.movementX || event.movementY))
        setSelected(i)
    },
    onClick: () => open(suggestions[i].entry.path),
  })

  return {
    query,
    typed,
    suggestions,
    selected,
    chosen,
    completion,
    change,
    open,
    inputProps,
    listProps,
    optionProps,
  }
}
