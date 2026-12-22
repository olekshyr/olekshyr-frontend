/**
 * Personal details shown on the resume, contact and home pages.
 * A `null` shows as a bracketed placeholder and is not a link.
 */
export const PROFILE: {
  name: string
  surname: string | null
  email: string | null
  /** profile URL, e.g. `https://github.com/name` */
  github: string | null
  linkedin: string | null
  /** city, country */
  location: string | null
} = {
  name: "Oleksandr",
  surname: "Shyrykalov",
  email: "info@olekshyr.dev",
  github: "https://github.com/olekshyr",
  linkedin: "https://www.linkedin.com/in/alexshyrykalov/",
  location: "Chișinău, Moldova",
}

/** A URL as shown in text: no scheme, no trailing slash. */
export const displayUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
