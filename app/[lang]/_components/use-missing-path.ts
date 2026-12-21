import { usePathname } from "next/navigation"

import { splitLocale } from "@/lib/i18n"

/**
 * `not-found` gets no params, so the parts of the 404 page that depend on the
 * URL read it here. The path is taken without its locale segment: English is
 * served by a rewrite, and that part is the same on the server and in the
 * browser.
 */
export function useMissingPath() {
  return splitLocale(usePathname()).rest
}
