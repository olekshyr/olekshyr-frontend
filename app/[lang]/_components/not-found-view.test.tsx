import { render, screen } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"

import { LocalePick } from "./locale-pick"
import { NotFoundView } from "./not-found-view"

const url = vi.hoisted(() => ({ path: "/", lang: "en" }))
vi.mock("next/navigation", () => ({
  usePathname: () => url.path,
  useParams: () => ({ lang: url.lang }),
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

const rows = () =>
  screen
    .getAllByRole("link")
    .filter((a) => a.textContent?.startsWith("->"))
    .map((a) => [a.textContent, a.getAttribute("href")])

beforeEach(() => {
  url.lang = "uk"
})

it("suggests the nearest page, in the language of the URL", () => {
  url.path = "/uk/resme"
  render(<NotFoundView lang="uk" candidates={["/", "/blog", "/resume"]} />)
  expect(screen.getByText(/open ~\/resme\.md/)).toBeInTheDocument()
  expect(rows()[0]).toEqual(["->~/resume.mdнайближчий збіг", "/uk/resume"])
})

it("offers only the blog and the home page when nothing is near", () => {
  url.path = "/uk/something-else-entirely"
  render(<NotFoundView lang="uk" candidates={["/", "/blog", "/resume"]} />)
  expect(rows().map(([, href]) => href)).toEqual(["/uk/blog", "/uk"])
})

it.each([
  ["ja", "Japanese"],
  ["xx", "English"],
])("LocalePick shows the view for %s: %s", (lang, text) => {
  url.lang = lang
  render(<LocalePick views={{ en: "English", uk: "Ukrainian", ja: "Japanese" }} />)
  expect(screen.getByText(text)).toBeInTheDocument()
})
