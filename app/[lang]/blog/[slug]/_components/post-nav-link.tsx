import Link from "next/link"
import type { ReactNode } from "react"

/** An underlined link with an arrow; on a phone, a labelled row. */
export function PostNavLink({
  href,
  label,
  before,
  after,
  children,
}: {
  href: string
  /** what the link leads to, shown on a phone in place of the arrow */
  label?: string
  before?: string
  after?: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className="text-accent underline underline-offset-5 hover:text-accent-hover max-sm:flex max-sm:min-h-14 max-sm:flex-col max-sm:justify-center max-sm:gap-0.5 max-sm:border-b max-sm:border-line max-sm:py-2 max-sm:text-foreground max-sm:no-underline"
    >
      {label && (
        <span className="text-[12px] text-muted sm:hidden">{label}</span>
      )}
      <span className="max-sm:font-sans max-sm:text-[16px]">
        {before && <span className="max-sm:hidden">{before}</span>}
        {children}
        {after && <span className="max-sm:hidden">{after}</span>}
      </span>
    </Link>
  )
}
