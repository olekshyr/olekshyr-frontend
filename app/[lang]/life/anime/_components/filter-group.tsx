import type { ReactNode } from "react"

/** A labelled row of filter chips. */
export function FilterGroup({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-2.5"
    >
      <span aria-hidden="true" className="text-label text-syntax-comment">
        {label}
      </span>
      {children}
    </div>
  )
}
