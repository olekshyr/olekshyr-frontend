import type { AnimeStatus } from "@/lib/anime"

/** Background of the status badge. */
export const BADGE: Record<AnimeStatus, string> = {
  watching: "bg-accent",
  reading: "bg-accent",
  completed: "bg-syntax-type",
  on_hold: "bg-syntax-string",
  dropped: "bg-(--ol-text-secondary)",
}
