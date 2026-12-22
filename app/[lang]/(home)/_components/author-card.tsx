import Image from "next/image"
import Link from "next/link"

import { Tok } from "@/components/site/code-block"
import { localePath, type Locale } from "@/lib/i18n"
import { PROFILE } from "@/lib/profile"

import { ROLE } from "./author-card.constants"
import { PHOTO } from "./home-photo.constants"

/** Below lg, where the photo has no pane of its own: a card linking to About. */
export function AuthorCard({ lang }: { lang: Locale }) {
  return (
    <section className="mt-6 flex max-w-120 flex-col gap-2 sm:ml-13 lg:hidden">
      <div aria-hidden="true" className="text-caption">
        <Tok c>&lt;</Tok>
        <Tok t>Author</Tok>
        <Tok c> /&gt;</Tok>
      </div>
      <Link
        href={localePath(lang, "/about")}
        className="flex items-stretch border border-frame bg-raised text-foreground no-underline hover:bg-hover"
      >
        {/* the photo, cropped to head and shoulders */}
        <span className="relative min-h-32 w-28 flex-none overflow-hidden border-r border-frame">
          <Image
            {...PHOTO}
            alt={PHOTO.alt}
            sizes="262px"
            className="absolute -top-22 -left-4.5 block h-auto w-65.5 max-w-none"
          />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 px-3.5 py-3">
          <span className="text-[17px] leading-[1.3] font-bold">
            {PROFILE.name}
          </span>
          <span className="font-sans text-[15px] leading-[1.45] text-secondary">
            {ROLE[lang]}
          </span>
          <span className="mt-auto text-label text-accent">
            about.md <span aria-hidden="true">-&gt;</span>
          </span>
        </span>
      </Link>
    </section>
  )
}
