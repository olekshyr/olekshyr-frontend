import { describe, expect, it } from "vitest"

import { localeAlternates, localePath, splitLocale } from "./i18n"

describe("splitLocale", () => {
  it.each([
    ["/uk/blog", "uk", "/blog"],
    ["/en", "en", "/"],
    ["/blog", null, "/blog"],
    ["/", null, "/"],
    // starts like a locale, but is not one
    ["/ukraine", null, "/ukraine"],
  ])("splits %s", (path, locale, rest) => {
    expect(splitLocale(path)).toEqual({ locale, rest })
  })
})

it.each([
  ["en", "/blog", "/blog"],
  ["en", "/", "/"],
  ["uk", "/blog", "/uk/blog"],
  ["ja", "/", "/ja"],
] as const)("localePath(%s, %s) is %s", (locale, path, expected) => {
  expect(localePath(locale, path)).toBe(expected)
})

describe("localeAlternates", () => {
  it("links every language, with English as the default", () => {
    expect(localeAlternates("uk", "/blog")).toEqual({
      canonical: "/uk/blog",
      languages: {
        en: "/blog",
        uk: "/uk/blog",
        ja: "/ja/blog",
        "x-default": "/blog",
      },
    })
  })

  it("has no default for a page that is not in English", () => {
    expect(localeAlternates("ja", "/blog/x", ["ja"]).languages).toEqual({
      ja: "/ja/blog/x",
    })
  })
})
