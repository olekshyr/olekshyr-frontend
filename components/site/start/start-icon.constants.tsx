import type { ReactNode } from "react"

import type { StartIconName } from "@/lib/start-search"

/** Line icons on a 20 by 20 grid, drawn for the start view. */
export const START_ICONS: Record<
  StartIconName | "back" | "go" | "search",
  ReactNode
> = {
  home: <path d="M3 9.2L10 3.4l7 5.8V16a1 1 0 0 1-1 1h-3.6v-4.6H7.6V17H4a1 1 0 0 1-1-1z"/>,
  blog: <path d="M3.5 5h13M3.5 10h13M3.5 15h8"/>,
  post: (
    <>
      <path d="M5 2.8h6.6L15.5 6.7V16.2a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V3.8a1 1 0 0 1 .5-1z"/>
      <path d="M11.5 3v4h4M7.5 11h5M7.5 13.8h3"/>
    </>
  ),
  projects: (
    <>
      <rect x="3" y="3" width="5.8" height="5.8" rx="1.5"/>
      <rect x="11.2" y="3" width="5.8" height="5.8" rx="1.5"/>
      <rect x="3" y="11.2" width="5.8" height="5.8" rx="1.5"/>
      <rect x="11.2" y="11.2" width="5.8" height="5.8" rx="1.5"/>
    </>
  ),
  project: (
    <>
      <path d="M10 2.8l6.3 3.5v7.4L10 17.2l-6.3-3.5V6.3z"/>
      <path d="M3.9 6.4L10 9.8l6.1-3.4M10 9.8v7.2"/>
    </>
  ),
  about: (
    <>
      <circle cx="10" cy="6.7" r="3.3"/>
      <path d="M3.8 17c.5-3.3 3-5.2 6.2-5.2s5.7 1.9 6.2 5.2"/>
    </>
  ),
  resume: (
    <>
      <rect x="2.8" y="6" width="14.4" height="10.5" rx="1.8"/>
      <path d="M7 6V4.6c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2V6M2.8 10.7h14.4"/>
    </>
  ),
  anime: (
    <>
      <rect x="2.8" y="4" width="14.4" height="12" rx="2.2"/>
      <path d="M8.5 7.7v4.6l3.9-2.3z"/>
    </>
  ),
  contact: (
    <>
      <rect x="2.8" y="4.5" width="14.4" height="11" rx="1.8"/>
      <path d="M3.2 6l6.8 5 6.8-5"/>
    </>
  ),
  back: (
    <>
      <path d="M7 4.5L3.3 8.2 7 11.9"/>
      <path d="M3.5 8.2h8.3a4.3 4.3 0 0 1 0 8.6H8"/>
    </>
  ),
  go: <path d="M4 10h12M11 5l5 5-5 5"/>,
  search: (
    <>
      <circle cx="8.7" cy="8.7" r="5.7"/>
      <path d="M13 13l4 4"/>
    </>
  ),
}
