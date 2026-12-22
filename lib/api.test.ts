import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { handlers } from "../mocks/handlers.mjs"
import { getPost, getPosts, getTags, listPosts } from "./api"

// only callable inside a Next.js cache scope
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }))

const API = "http://api.test"

// the same mock API as `pnpm dev:mock`, which follows docs/api-requirements-*
const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

beforeEach(() => {
  vi.stubEnv("API_URL", API)
  vi.stubEnv("PUBLIC_API_KEY", "test-key")
  vi.stubEnv("API_KEY_HEADER", undefined)
})

describe("listPosts", () => {
  it("asks for a zero-based page, with the key and the language", async () => {
    let request: Request | undefined
    server.use(
      http.get(`${API}/api/v1/posts`, (info) => {
        request = info.request
        return HttpResponse.json({ content: [], page: {} })
      })
    )
    await listPosts("uk", { page: 2, tag: "java", oldest: true })

    expect(Object.fromEntries(new URL(request!.url).searchParams)).toEqual({
      include: "untranslated",
      page: "1",
      size: "10",
      tag: "java",
      sort: "publishedAt,asc",
    })
    expect(request!.headers.get("x-api-key")).toBe("test-key")
    expect(request!.headers.get("accept-language")).toBe("uk")
  })

  it("marks posts that are not translated", async () => {
    const { content } = await listPosts("ja", { page: 1 })
    expect(content).toHaveLength(10)
    expect(content.some((post) => post.translated === false)).toBe(true)
  })

  it("throws when the API fails", async () => {
    server.use(
      http.get(`${API}/api/v1/posts`, () =>
        HttpResponse.json(null, { status: 500 })
      )
    )
    await expect(listPosts("en", { page: 1 })).rejects.toThrow("500")
  })

  it("throws when the key is not set", async () => {
    vi.stubEnv("PUBLIC_API_KEY", undefined)
    await expect(listPosts("en", { page: 1 })).rejects.toThrow("PUBLIC_API_KEY")
  })
})

it("getPosts collects every page", async () => {
  const pages: string[] = []
  server.use(
    http.get(`${API}/api/v1/posts`, ({ request }) => {
      const page = new URL(request.url).searchParams.get("page")!
      pages.push(page)
      return HttpResponse.json({
        content: [{ slug: `post-${page}` }],
        page: { totalPages: 3 },
      })
    })
  )
  const posts = await getPosts("en")
  expect(pages).toEqual(["0", "1", "2"])
  expect(posts.map((post) => post.slug)).toEqual(["post-0", "post-1", "post-2"])
})

describe("getTags", () => {
  it("names tags in the language", async () => {
    const tags = await getTags("uk")
    expect(tags.find((tag) => tag.slug === "site")?.name).toBe("Сайт")
  })

  it("is empty while the API has no tag endpoint", async () => {
    server.use(
      http.get(`${API}/api/v1/tags`, () =>
        HttpResponse.json(null, { status: 404 })
      )
    )
    expect(await getTags("en")).toEqual([])
  })
})

describe("getPost", () => {
  it("returns a published post", async () => {
    const result = await getPost("post-27", "en")
    expect(result).toMatchObject({ status: "ok", post: { slug: "post-27" } })
  })

  it("tells an untranslated post from a missing one", async () => {
    // post-25 is published in English only
    expect(await getPost("post-25", "ja")).toEqual({ status: "untranslated" })
    expect(await getPost("nope", "ja")).toEqual({ status: "missing" })
  })
})
