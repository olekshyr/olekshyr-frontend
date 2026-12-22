import type { HomeRow } from "./home-section"

export const POSTS: HomeRow[] = [
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title one]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#java",
  },
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title two]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#react",
  },
  {
    href: "/blog",
    date: "[2026-00-00]",
    title: "[Post title three]",
    excerpt: "[A one-line excerpt appears here.]",
    tag: "#site",
  },
]

/** A link in the footer. */
export const LINK =
  "text-accent underline underline-offset-5 hover:text-accent-hover"
