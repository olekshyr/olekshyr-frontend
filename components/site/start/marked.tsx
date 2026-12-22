import { cn } from "@/lib/utils"

/** Text with the letters at these positions standing out. */
export function Marked({
  text,
  marks,
  className = "text-foreground",
}: {
  text: string
  marks: number[]
  /** of the letters that stand out */
  className?: string
}) {
  if (marks.length === 0) return text
  const parts: { on: boolean; text: string }[] = []
  for (let i = 0; i < text.length; i++) {
    const on = marks.includes(i)
    const last = parts.at(-1)
    if (last?.on === on) last.text += text[i]
    else parts.push({ on, text: text[i] })
  }
  return parts.map((part, i) =>
    part.on ? (
      <mark key={i} className={cn("bg-transparent font-semibold", className)}>
        {part.text}
      </mark>
    ) : (
      part.text
    )
  )
}
