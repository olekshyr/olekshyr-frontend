import {
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react"

import { completionOf } from "@/lib/start-search"

import type { StartSuggestion } from "./start-suggestions"

/** Nothing is chosen until the visitor types or uses the arrows. */
const NONE = -1

export type StartSearch = ReturnType<typeof useStartSearch>

/** How the start view behaves, whichever design draws it. */
export function useStartSearch({
  suggestions,
  query,
  onQuery,
  onOpen,
  completes,
  preselects,
  labels,
}: {
  suggestions: StartSuggestion[]
  query: string
  onQuery: (query: string) => void
  /** gets a locale-less URL */
  onOpen: (path: string) => void
  /** whether the design shows the rest of the name, which Tab accepts */
  completes: boolean
  /** whether the first row is chosen before anything is typed */
  preselects: boolean
  labels: { whereTo: string; suggestions: string }
}) {
  const id = useId()
  const optionId = (i: number) => `${id}-${i}`
  const [picked, setSelected] = useState(NONE)
  const [composing, setComposing] = useState(false)

  const selected = picked === NONE && preselects ? 0 : picked
  const typed = query.trim() !== ""
  const chosen = suggestions[selected]
  const completion =
    completes && !composing ? completionOf(query, chosen?.entry.label) : ""

  const change = (next: string) => {
    onQuery(next)
    // the best match, ready for Enter
    setSelected(next.trim() ? 0 : NONE)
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
    else if (event.key === "Enter") open()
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
    "aria-autocomplete": completes ? "both" : "list",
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
      if (!typed) setSelected(NONE)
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
