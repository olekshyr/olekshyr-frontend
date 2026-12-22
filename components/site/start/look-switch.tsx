"use client"

import type { Ref } from "react"

import { START_LOOKS } from "@/lib/start-look"

import { LOOK_NAME } from "./look-switch.constants"
import { setLook, useLook } from "./start-look-store"

/** A small switch between the designs of the start view. */
export function LookSwitch({ ref }: { ref?: Ref<HTMLDivElement> }) {
  const current = useLook()
  return (
    <div
      ref={ref}
      role="group"
      aria-label="Design"
      className="flex font-mono text-caption"
    >
      {START_LOOKS.map((look) => (
        <button
          key={look}
          type="button"
          aria-pressed={look === current}
          // with a mouse the focus stays in the field
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setLook(look)}
          className="min-h-8 cursor-pointer border border-frame px-3 text-muted not-first:border-l-0 hover:text-foreground focus-visible:z-10 aria-pressed:bg-hover aria-pressed:text-accent pointer-coarse:min-h-11"
        >
          {LOOK_NAME[look]}
        </button>
      ))}
    </div>
  )
}
