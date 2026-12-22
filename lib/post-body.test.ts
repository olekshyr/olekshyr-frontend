import { expect, it } from "vitest"

import { withOutline } from "./post-body"

it("numbers the h2 headings and lists them as plain text", () => {
  const { html, outline } = withOutline(
    "<h2>Q &amp; A</h2><p>text</p><h3>skipped</h3><h2>With <code>code</code></h2>"
  )
  expect(html).toBe(
    '<h2 id="section-1">Q &amp; A</h2><p>text</p><h3>skipped</h3><h2 id="section-2">With <code>code</code></h2>'
  )
  expect(outline).toEqual([
    { id: "section-1", text: "Q & A" },
    { id: "section-2", text: "With code" },
  ])
})

it("replaces an id the heading had and keeps other attributes", () => {
  expect(withOutline('<h2 id="old" class="x">A</h2>').html).toBe(
    '<h2 id="section-1" class="x">A</h2>'
  )
})
