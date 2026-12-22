import { setupServer } from "msw/node"
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest"

import { explorerFiles } from "@/components/site/site-files"
import { LOCALES, SITE_URL } from "@/lib/i18n"

import { handlers } from "../mocks/handlers.mjs"
import sitemap from "./sitemap"

// only callable inside a Next.js cache scope
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }))

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
afterAll(() => server.close())

beforeEach(() => {
  vi.stubEnv("API_URL", "http://api.test")
  vi.stubEnv("PUBLIC_API_KEY", "test-key")
})

it.each(LOCALES)("lists every page the explorer links to in %s", async (lang) => {
  const urls = new Set((await sitemap()).map((entry) => entry.url))
  for (const { href } of explorerFiles(lang, null)) {
    expect(urls).toContain(`${SITE_URL}${href}`.replace(/\/$/, "") || SITE_URL)
  }
})
