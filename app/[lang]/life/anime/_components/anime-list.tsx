import { Pagination } from "@/components/site/pagination"
import type { AnimeEntry, AnimeKind, AnimeStatus } from "@/lib/anime"
import {
  ANIME_PAGE_SIZE,
  ANIME_SORTS,
  animeViewPath,
  isAnimeFiltered,
  withKind,
  type AnimeSelection,
  type AnimeSort,
  type AnimeView,
} from "@/lib/anime-view"
import { localePath, type Locale } from "@/lib/i18n"

import { AnimeCard } from "./anime-card"
import { FilterChip } from "./filter-chip"
import { FilterGroup } from "./filter-group"

export type AnimeListLabels = {
  show: string
  status: string
  sort: string
  all: string
  kinds: Record<AnimeKind, string>
  statuses: Record<AnimeStatus, string>
  sorts: Record<AnimeSort, string>
  /** `{n}` is replaced by e.g. `7/12` */
  progress: Record<AnimeKind, string>
  /** `{from}`, `{to}` and `{m}` are replaced by the range and the count */
  shown: string
  nothing: string
  pages: string
  previous: string
  next: string
}

/**
 * One page of the cover grid, with its filters, order and page links. As on
 * the blog, every control is a plain link to another view's URL, and links to
 * filtered or re-sorted views are `nofollow`.
 */
export function AnimeList({
  lang,
  view,
  entries,
  selection,
  labels,
}: {
  lang: Locale
  view: AnimeView
  /** the whole list */
  entries: AnimeEntry[]
  /** what the view shows of it */
  selection: AnimeSelection
  labels: AnimeListLabels
}) {
  const { rows, count, totalPages, kinds, statuses } = selection
  const target = (to: AnimeView) => ({
    href: localePath(lang, animeViewPath(to)),
    rel: isAnimeFiltered(to) ? "nofollow" : undefined,
  })
  const from = (view.page - 1) * ANIME_PAGE_SIZE + 1

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <FilterGroup label={labels.show}>
          {[null, ...kinds].map((kind) => (
            <FilterChip
              key={kind ?? ""}
              on={view.kind === kind}
              {...target(withKind(entries, view, kind))}
            >
              {kind ? labels.kinds[kind] : labels.all}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label={labels.status}>
          {[null, ...statuses].map((status) => (
            <FilterChip
              key={status ?? ""}
              on={view.status === status}
              {...target({ ...view, status, page: 1 })}
            >
              {status ? labels.statuses[status] : labels.all}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label={labels.sort}>
          {ANIME_SORTS.map((sort) => (
            <FilterChip
              key={sort}
              on={view.sort === sort}
              {...target({ ...view, sort, page: 1 })}
            >
              {labels.sorts[sort]}
            </FilterChip>
          ))}
        </FilterGroup>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-x-5 gap-y-7 border-t border-frame p-0 pt-5 @xl:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {rows.map((entry) => (
          <li key={entry.id}>
            <AnimeCard entry={entry} labels={labels} />
          </li>
        ))}
      </ul>
      <p className="m-0 text-label text-syntax-comment">
        {rows.length > 0
          ? labels.shown
              .replace("{from}", String(from))
              .replace("{to}", String(from + rows.length - 1))
              .replace("{m}", String(count))
          : labels.nothing}
      </p>
      {totalPages > 1 && (
        <Pagination
          page={view.page}
          totalPages={totalPages}
          target={(page) => target({ ...view, page })}
          labels={labels}
        />
      )}
    </>
  )
}
