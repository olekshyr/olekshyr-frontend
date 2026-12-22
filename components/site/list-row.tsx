import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { LineNo } from "./line-no"
import { ROW } from "./list-row.constants"

type BaseProps = { no: number; href: string }

export type PostRowProps = BaseProps & {
  variant?: "post"
  date: string
  title: string
  excerpt: string
  tag: string
  /**
   * translation missing: title drops to text-secondary, excerpt to text-muted,
   * and the row is not a link
   */
  missing?: boolean
  /** a button label (`open`, `no UA`) shown in place of the arrow */
  action?: string
}

export type ProjectRowProps = BaseProps & {
  variant: "project"
  name: string
  description: string
  stack: string
}

export type ListRowProps = PostRowProps | ProjectRowProps

export function ListRow(props: ListRowProps) {
  if (props.variant === "project") {
    const { no, href, name, description, stack } = props
    return (
      <Link href={href} className={ROW}>
        <LineNo n={no} />
        <span className="w-42.5 flex-none text-[17px] font-medium text-accent max-sm:w-full max-sm:text-[16px] max-sm:leading-[1.4]">
          {name}
        </span>
        <span className="min-w-0 flex-[1_1_12rem] font-sans text-body text-secondary max-sm:basis-full max-sm:text-row-excerpt">
          {description}
        </span>
        <span className="flex-none text-right text-caption text-syntax-string max-sm:w-full max-sm:text-left max-sm:text-[12px] @xl:w-45">
          {stack}
        </span>
      </Link>
    )
  }

  const { no, href, date, title, excerpt, tag, missing = false, action } = props
  const cells = (
    <>
      <LineNo n={no} />
      <span className="w-30 flex-none text-label text-muted max-sm:w-auto max-sm:text-[12px]">{date}</span>
      <span className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1 max-sm:order-1 max-sm:basis-full max-sm:gap-1.5">
        <span
          className={cn(
            "font-sans text-row-title max-sm:text-[18px]",
            missing ? "text-secondary" : "text-foreground"
          )}
        >
          {title}
        </span>
        <span
          className={cn(
            "font-sans text-row-excerpt",
            missing ? "text-muted" : "text-secondary"
          )}
        >
          {excerpt}
        </span>
      </span>
      <span
        className={cn(
          "flex-none text-label text-syntax-type max-sm:w-auto max-sm:text-[12px]",
          // on a phone the tag follows the date: `2026-01-02 | #java`
          tag &&
            "max-sm:before:mx-[1ch] max-sm:before:text-muted max-sm:before:content-['|']",
          action ? "@xl:w-28" : "w-20"
        )}
      >
        {tag}
      </span>
      {action ? (
        <span
          className={cn(
            buttonVariants({ variant: missing ? "disabled" : "primary" }),
            "min-h-11 w-32.5 px-3 max-sm:hidden"
          )}
        >
          {action}
        </span>
      ) : (
        <span aria-hidden="true" className="flex-none text-[16px] text-accent max-sm:hidden">
          -&gt;
        </span>
      )}
    </>
  )

  if (missing) {
    return (
      <div aria-disabled="true" className={cn(ROW, "hover:bg-transparent")}>
        {cells}
      </div>
    )
  }

  return (
    <Link href={href} className={ROW}>
      {cells}
    </Link>
  )
}
