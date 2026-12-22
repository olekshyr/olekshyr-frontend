import type { PostSummary } from "@/lib/api"

import type { HomeRow } from "./home-section"

/** How many posts the home page shows. */
export const LATEST_POSTS = 3

/** The newest posts as home page rows; `posts` comes newest first. */
export const latestPostRows = (posts: PostSummary[]): HomeRow[] =>
  posts.slice(0, LATEST_POSTS).map((post) => ({
    href: `/blog/${post.slug}`,
    date: post.publishedAt.slice(0, 10),
    title: post.title,
    excerpt: post.excerpt,
    tag: post.tags[0] ? `#${post.tags[0].slug}` : "",
  }))
