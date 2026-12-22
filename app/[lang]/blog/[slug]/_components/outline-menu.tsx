import type { OutlineItem } from "@/lib/post-body"

/** The post's sections, folded above it where the outline pane does not fit. */
export function OutlineMenu({
  label,
  items,
}: {
  label: string
  items: OutlineItem[]
}) {
  if (items.length === 0) return null
  return (
    <details className="border border-frame lg:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center px-3.5 text-caption text-secondary">
        {label} ({items.length})
      </summary>
      <nav aria-label={label} className="flex flex-col px-3.5 pt-1 pb-3 text-label">
        {items.map(({ id, text }) => (
          <a
            key={id}
            href={`#${id}`}
            className="flex min-h-10 items-center text-accent underline underline-offset-5 hover:text-accent-hover"
          >
            {text}
          </a>
        ))}
      </nav>
    </details>
  )
}
