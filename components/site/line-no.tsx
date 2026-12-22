import { cn } from "@/lib/utils"

/** A single decorative line number in the 28px gutter. Phones have none. */
export function LineNo({ n, className }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "w-7 flex-none text-right text-code text-gutter select-none max-sm:hidden",
        className
      )}
    >
      {n}
    </span>
  )
}
