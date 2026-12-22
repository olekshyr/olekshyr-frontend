import type { MetadataRoute } from "next"

import { LOCALES, SITE_URL, localePath } from "@/lib/i18n"

/**
 * Filtered and re-sorted views of the blog and the anime list are kept out of
 * crawling, as Google recommends for faceted navigation. The plain lists and
 * their pages stay open.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: LOCALES.flatMap((locale) => [
        `${localePath(locale, "/blog")}/tag/`,
        `${localePath(locale, "/blog")}/sort/`,
        `${localePath(locale, "/life/anime")}/kind/`,
        `${localePath(locale, "/life/anime")}/status/`,
        `${localePath(locale, "/life/anime")}/sort/`,
      ]),
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
