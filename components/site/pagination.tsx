import Link from "next/link"

/** Page numbers to show: the ends, the current page and its neighbours. */
function pageNumbers(page: number, totalPages: number): (number | null)[] {
  const numbers = [...new Set([1, totalPages, page - 1, page, page + 1])]
    .filter((n) => n >= 1 && n <= totalPages)
    .sort((a, b) => a - b)
  // null marks a gap
  return numbers.flatMap((n, i) =>
    i > 0 && n - numbers[i - 1] > 1 ? [null, n] : [n]
  )
}

/** Links to the pages of a list, around the current one. */
export function Pagination({
  page,
  totalPages,
  target,
  labels,
}: {
  page: number
  totalPages: number
  target: (page: number) => { href: string; rel: string | undefined }
  labels: { pages: string; previous: string; next: string }
}) {
  const cell =
    "inline-flex min-h-11 min-w-11 items-center justify-center border px-3 text-label no-underline"
  const link = `${cell} border-control text-foreground hover:border-accent hover:text-accent`
  const off = `${cell} border-dashed border-control text-secondary`

  return (
    <nav aria-label={labels.pages} className="flex flex-wrap items-center gap-2">
      {page > 1 ? (
        <Link {...target(page - 1)} className={link}>
          &lt; {labels.previous}
        </Link>
      ) : (
        <span aria-disabled="true" className={off}>
          &lt; {labels.previous}
        </span>
      )}
      {pageNumbers(page, totalPages).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
            ..
          </span>
        ) : n === page ? (
          <span
            key={n}
            aria-current="page"
            className={`${cell} border-accent bg-accent text-on-accent`}
          >
            {n}
          </span>
        ) : (
          <Link key={n} {...target(n)} className={link}>
            {n}
          </Link>
        )
      )}
      {page < totalPages ? (
        <Link {...target(page + 1)} className={link}>
          {labels.next} &gt;
        </Link>
      ) : (
        <span aria-disabled="true" className={off}>
          {labels.next} &gt;
        </span>
      )}
    </nav>
  )
}
