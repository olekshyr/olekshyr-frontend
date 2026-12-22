import { sectionLines, type HomeRow } from "./home-section"

/** Line of the first section, after line 10, `// below the fold`. */
const FIRST_LINE = 11

/**
 * Where each part below the fold starts, numbered without gaps. Without posts
 * (none published, or the API is down) the posts section is left out:
 * `posts` is null and the projects take its lines.
 */
export function homeLines(posts: HomeRow[], projects: HomeRow[]) {
  const postsNo = posts.length > 0 ? FIRST_LINE : null
  const projectsNo =
    postsNo === null ? FIRST_LINE : postsNo + sectionLines(posts)
  return {
    posts: postsNo,
    projects: projectsNo,
    footer: projectsNo + sectionLines(projects),
  }
}
