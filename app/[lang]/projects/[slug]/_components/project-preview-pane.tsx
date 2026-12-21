import Image from "next/image"
import { Fragment } from "react"

import type { ProjectPreview } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** The split pane's content: a screenshot, its placeholder, or a diagram. */
export function ProjectPreviewPane({ preview }: { preview: ProjectPreview }) {
  if (preview.kind === "shot") {
    return preview.src ? (
      <Image
        src={preview.src}
        alt={preview.caption}
        width={1600}
        height={1000}
        sizes="(min-width: 1024px) 30vw, 100vw"
        className="block h-auto w-full border border-frame"
      />
    ) : (
      <div className="flex aspect-16/10 w-full items-center justify-center border border-control bg-selected p-6 text-center text-label text-muted">
        {preview.caption}
      </div>
    )
  }

  const box = "w-full border bg-selected px-4.5 py-3.5 text-center"
  return (
    <div
      role="img"
      aria-label={preview.nodes.map((node) => node.label).join(" -> ")}
      className="flex w-full flex-col items-center text-label"
    >
      {preview.nodes.map((node, i) => (
        <Fragment key={node.label}>
          <div
            className={cn(
              box,
              node.accent ? "border-accent text-accent" : "border-control"
            )}
          >
            {node.label}
          </div>
          {i < preview.nodes.length - 1 && (
            <div className="text-center leading-[1.6] text-syntax-comment">
              <span className="relative">
                |
                {node.note && (
                  <span className="absolute left-full ml-2 whitespace-nowrap">
                    {node.note}
                  </span>
                )}
              </span>
              <br />v
            </div>
          )}
        </Fragment>
      ))}
    </div>
  )
}
