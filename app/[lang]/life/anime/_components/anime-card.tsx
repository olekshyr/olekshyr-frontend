import type { AnimeEntry } from "@/lib/anime"
import { cn } from "@/lib/utils"

import { BADGE } from "./anime-card.constants"
import type { AnimeListLabels } from "./anime-list"

/** A cover with its status, score, title and progress; links to the list service. */
export function AnimeCard({
  entry,
  labels,
}: {
  entry: AnimeEntry
  labels: Pick<AnimeListLabels, "kinds" | "statuses" | "progress">
}) {
  const corner = "absolute inline-flex min-h-7 items-center px-2.5"
  const content = (
    <>
      <div className="relative flex aspect-2/3 items-center justify-center overflow-hidden border border-control bg-selected group-hover:border-accent">
        {entry.cover ? (
          // covers come from the list service, in whatever size it has
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.cover}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <span aria-hidden="true" className="text-caption text-syntax-comment">
            [cover]
          </span>
        )}
        <span
          className={cn(
            corner,
            "top-0 left-0 text-[12px] font-bold text-on-accent",
            BADGE[entry.status]
          )}
        >
          {labels.statuses[entry.status]}
        </span>
        <span
          className={cn(
            corner,
            "right-0 bottom-0 border-t border-l border-control bg-background text-caption text-syntax-string"
          )}
        >
          {entry.score === null ? "-" : `${entry.score}/10`}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-sans text-[17px] leading-[1.3] font-semibold group-hover:text-accent-hover">
          {entry.title}
        </span>
        <span className="flex flex-wrap justify-between gap-x-3 text-caption text-syntax-type">
          <span>{labels.kinds[entry.kind]}</span>
          <span className="text-secondary">
            {labels.progress[entry.kind].replace(
              "{n}",
              `${entry.seen}/${entry.total ?? "?"}`
            )}
          </span>
        </span>
      </div>
    </>
  )
  const card = "group flex flex-col gap-2.5 text-foreground no-underline"

  return entry.url ? (
    <a href={entry.url} className={card}>
      {content}
    </a>
  ) : (
    <div className={card}>{content}</div>
  )
}
