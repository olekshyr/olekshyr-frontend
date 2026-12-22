import { cn } from "@/lib/utils"

/** A multi-line gutter counting from `start` for `count` lines. Phones have none. */
export function Gutter({
  start = 1,
  count,
  className,
}: {
  start?: number
  count: number
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "w-7 flex-none pt-0.5 text-right text-code leading-[1.9] text-gutter select-none max-sm:hidden",
        className
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="block">
          {start + i}
        </span>
      ))}
    </div>
  )
}
