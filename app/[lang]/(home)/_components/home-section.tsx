import Link from "next/link"
import type { ReactNode } from "react"

import { Tok } from "@/components/site/code-block"
import { LineNo } from "@/components/site/line-no"
import { ListRow, type PostRowProps, type ProjectRowProps } from "@/components/site/list-row"
import { localePath, type Locale } from "@/lib/i18n"

/** A row before the section numbers its lines. */
export type HomeRow = Omit<PostRowProps, "no"> | Omit<ProjectRowProps, "no">

/** Lines a section takes: its tag, its rows and the "all" link. */
export const sectionLines = (rows: HomeRow[]) => rows.length + 2

/** A home page section: a code line as its heading, rows and an "all" link. */
export function HomeSection({
  lang,
  no,
  tag,
  props,
  heading,
  rows,
  moreHref,
  moreLabel,
}: {
  lang: Locale
  /** line number of the tag; the rows and the link count on from it */
  no: number
  tag: string
  props?: ReactNode
  /** what screen readers hear in place of the tag */
  heading: string
  rows: HomeRow[]
  moreHref: string
  moreLabel: string
}) {
  return (
    <section className="mt-14 flex flex-col gap-3.5">
      <h2 className="relative m-0 flex gap-5 px-2 text-code font-normal">
        <LineNo n={no} />
        {/* absolute: `relative` above keeps it from stretching the page */}
        <span className="sr-only">{heading}</span>
        <span aria-hidden="true">
          <Tok c>&lt;</Tok>
          <Tok t>{tag}</Tok>
          {props}
          <Tok c> /&gt;</Tok>
        </span>
      </h2>
      <div className="flex flex-col border-t border-frame">
        {rows.map((row, i) => (
          <ListRow
            key={i}
            {...row}
            no={no + 1 + i}
            href={localePath(lang, row.href)}
          />
        ))}
      </div>
      <div className="flex gap-5 px-2">
        <LineNo n={no + sectionLines(rows) - 1} />
        <Link
          href={localePath(lang, moreHref)}
          className="text-code text-accent underline underline-offset-5 hover:text-accent-hover"
        >
          {moreLabel}
        </Link>
      </div>
    </section>
  )
}
