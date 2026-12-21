"use client"

import { useState } from "react"

import {
  ANIME_KINDS,
  ANIME_STATUSES,
  type AnimeEntry,
  type AnimeKind,
  type AnimeStatus,
} from "@/lib/anime"

import { AnimeCard } from "./anime-card"
import { FilterChip } from "./filter-chip"

export type AnimeListLabels = {
  show: string
  status: string
  all: string
  kinds: Record<AnimeKind, string>
  statuses: Record<AnimeStatus, string>
  /** `{n}` and `{m}` are replaced by the shown and total counts */
  shown: string
  nothing: string
}

/** The cover grid with its kind and status filters. Filtering is in the browser. */
export function AnimeList({
  entries,
  labels,
}: {
  entries: AnimeEntry[]
  labels: AnimeListLabels
}) {
  const [kind, setKind] = useState<AnimeKind | null>(null)
  const [status, setStatus] = useState<AnimeStatus | null>(null)

  const rows = entries.filter(
    (entry) =>
      (kind === null || entry.kind === kind) &&
      (status === null || entry.status === status)
  )
  // only the statuses the list has
  const statuses = ANIME_STATUSES.filter((s) =>
    entries.some((entry) => entry.status === s)
  )
  const group = "flex flex-wrap items-center gap-2.5"
  const legend = "text-label text-syntax-comment"

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label={labels.show} className={group}>
          <span aria-hidden="true" className={legend}>
            {labels.show}
          </span>
          <FilterChip on={kind === null} onClick={() => setKind(null)}>
            {labels.all}
          </FilterChip>
          {ANIME_KINDS.map((k) => (
            <FilterChip key={k} on={kind === k} onClick={() => setKind(k)}>
              {labels.kinds[k]}
            </FilterChip>
          ))}
        </div>
        <div role="group" aria-label={labels.status} className={group}>
          <span aria-hidden="true" className={legend}>
            {labels.status}
          </span>
          <FilterChip on={status === null} onClick={() => setStatus(null)}>
            {labels.all}
          </FilterChip>
          {statuses.map((s) => (
            <FilterChip key={s} on={status === s} onClick={() => setStatus(s)}>
              {labels.statuses[s]}
            </FilterChip>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-x-5 gap-y-7 border-t border-frame p-0 pt-5 @xl:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {rows.map((entry) => (
          <li key={entry.id}>
            <AnimeCard entry={entry} labels={labels} />
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="m-0 text-label text-syntax-comment">
        {rows.length > 0
          ? labels.shown
              .replace("{n}", String(rows.length))
              .replace("{m}", String(entries.length))
          : labels.nothing}
      </p>
    </>
  )
}
