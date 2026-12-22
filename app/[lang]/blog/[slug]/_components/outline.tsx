import type { OutlineItem } from "@/lib/post-body"

/** The post's sections, in a pane beside it. */
export function Outline({
  label,
  title,
  items,
}: {
  label: string
  title: string
  items: OutlineItem[]
}) {
  const item =
    "flex min-h-9 items-center border-l-2 py-1 pl-3 no-underline hover:text-foreground"
  return (
    <aside className="hidden w-70 flex-none flex-col gap-1.5 border-l border-line bg-raised px-6 py-8 text-label lg:flex lg:min-h-0 lg:overflow-y-auto">
      <div className="mb-2 text-caption text-muted">{label}</div>
      <a href="#top" className={`${item} border-accent text-accent`}>
        {title}
      </a>
      {items.map(({ id, text }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`${item} border-transparent text-secondary`}
        >
          {text}
        </a>
      ))}
    </aside>
  )
}
