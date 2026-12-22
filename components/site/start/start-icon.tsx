import { cn } from "@/lib/utils"

import { START_ICONS } from "./start-icon.constants"

export function StartIcon({
  name,
  className,
}: {
  name: keyof typeof START_ICONS
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-5 flex-none", className)}
    >
      {START_ICONS[name]}
    </svg>
  )
}
