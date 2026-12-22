import Link from "next/link"
import type { ReactNode } from "react"

import { toggleVariants } from "@/components/ui/toggle-variants"

/** A link to another view of the list, marked when it is the current one. */
export function FilterChip({
  on,
  href,
  rel,
  children,
}: {
  on: boolean
  href: string
  rel: string | undefined
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      rel={rel}
      aria-current={on ? "true" : undefined}
      data-state={on ? "on" : "off"}
      className={toggleVariants()}
    >
      {children}
    </Link>
  )
}
