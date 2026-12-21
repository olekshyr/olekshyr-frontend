import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  vi,
} from "vitest"

import { handlers } from "../mocks/handlers.mjs"
import { getAnimeList } from "./mal"

// only callable inside a Next.js cache scope
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }))

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
afterEach(() => {
  server.resetHandlers()
  vi.restoreAllMocks()
})
afterAll(() => server.close())

beforeEach(() => {
  vi.stubEnv("MAL_API_URL", "http://mal.test/v2")
  vi.stubEnv("MAL_CLIENT_ID", "test-id")
  vi.stubEnv("MAL_USERNAME", "mock-user")
})

const titles = async (locale: "en" | "ja") =>
  (await getAnimeList(locale))!.map((entry) => entry.title)

it("merges every page of both lists, newest update first", async () => {
  // the mock serves 25 entries per page
  const all = await titles("en")
  expect(all).toHaveLength(67)
  expect(all.slice(0, 7)).toEqual([
    "Smoking Behind the Supermarket with You",
    "Hajime no Ippo",
    "Frieren: Beyond Journey's End",
    "Vagabond",
    "Mushishi",
    "Paused Show",
    "Dropped Show",
  ])
})

it("leaves planned titles out", async () => {
  expect((await titles("en")).join()).not.toContain("Planned")
})

it("uses the Japanese title, or the original where there is none", async () => {
  expect(await titles("ja")).toContain("葬送のフリーレン")
  expect(await titles("ja")).toContain("Paused Show")
})

it("reads progress, with no total while it is not known", async () => {
  const [show, manga] = (await getAnimeList("en"))!
  expect(show).toMatchObject({ kind: "anime", seen: 7, total: 12 })
  expect(manga).toMatchObject({ kind: "manga", seen: 40, total: null })
})

it("turns a score of 0 into no score", async () => {
  const [first, second] = (await getAnimeList("en"))!
  expect(first).toMatchObject({ kind: "anime", status: "watching", score: null })
  expect(second).toMatchObject({ kind: "manga", status: "reading", score: 9 })
})

it.each([
  ["it is not configured", () => vi.stubEnv("MAL_CLIENT_ID", undefined)],
  [
    "the service fails",
    () =>
      server.use(
        http.get("http://mal.test/v2/users/:user/mangalist", () =>
          HttpResponse.json(null, { status: 503 })
        )
      ),
  ],
])("is null, not an error, when %s", async (_name, arrange) => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  arrange()
  expect(await getAnimeList("en")).toBeNull()
  expect(log).toHaveBeenCalledOnce()
})
