# Editor tabs, the empty editor and the start view

Status: approved and built.

## Why

The site is styled as a code editor, but its tab strip is decoration: each page
hard-codes its own tabs and most of them are not links. This makes the strip
behave as it does in a real editor, and gives the state with no open files
something useful to show.

## Goals

- Opening a page opens a tab. Tabs switch on click and close with a cross or a
  mouse wheel click.
- With every tab closed, the editor shows a start view instead of a file.
- The same start view opens over any page with Ctrl+P, to go to a page or post.
- The start view looks like a finished product, not a stock component.

Not goals: dragging tabs, pinning tabs, splitting the editor, running commands
from the field, full-text search in posts.

It has failed if it looks like the VS Code or JetBrains palette, if tabs jump
around while a page loads, or if the site is worse to use without the keyboard.

## Approaches

**What happens when the last tab closes**

| | Trade-off |
| --- | --- |
| **`/empty`, its own address (picked)** | Back, reload and links work as usual. The address is visible and can be shared. |
| Cover the page that was open | No extra address, but reload flashes the page, Back skips it and opening it again needs special handling. |
| One permanent editor frame around all pages | Every page has to be reworked for little visible gain. |

**How "go to file" looks**

| | Trade-off |
| --- | --- |
| **A full-page view with a field and suggestions below (picked)** | Calm, and the same view serves `/empty`. It hides the page while open. |
| A dense list with a preview pane, as in code editors | Shows more at once, but was rejected as the wrong feel. |
| A small floating card | Keeps the page in sight, but reads as a popup. |

## Tabs

- A tab stands for a **file**, not an address. `/blog`, `/blog/page/2` and
  `/blog/tag/java` are one tab, which reopens the view last seen in it. The
  anime list works the same way.
- A new tab goes to the right of the active one. Opening a file that already
  has a tab switches to it.
- Two open files with the same name also show their folder: `blog/index.tsx`,
  `projects/index.tsx`.
- Closing the active tab opens its right neighbour, or else the left one.
  Closing the last one opens `/empty`. Closing another tab leaves the page as
  it is.
- The cross is always there, fainter on inactive tabs. A `+` after the last tab
  opens the start view. The strip scrolls sideways, and the active tab is
  scrolled into view.
- Tabs survive a reload and a language switch. A new visit starts with only the
  page it landed on (`sessionStorage`, addresses without the locale).
- After a reload the strip must not visibly jump when the stored tabs appear.
- The 404 page shows its `404` tab next to the stored ones. It is not stored,
  and a stored tab whose page turned out to be missing is dropped.
- Side panes (`photo.jpg`, `resume.pdf`, ...) keep their fixed tab.
- Tabs are real links, so they work without JavaScript, where the strip holds
  only the current file.

## Start view

One view, in two places: inside the editor at `/empty`, and over the whole
window from any page. It is drawn like a menu in a command line, from the top
left corner of its window: monospace text only, no box, icons or rounded
corners.

- The field is a line between two rules: `>`, "Where to?", a block cursor and
  the rest of the name in grey. The cursor is solid while you type and blinks
  after a pause. Over a page, the close button ends this line.
- Each line of the menu has a name and its file. The chosen one has a green `>`
  and a faint background to both edges, like the current line of an editor.
- A dim line under the menu names the keys; touch screens do not show it.

**Before typing** it suggests the last closed tab, then blog, projects, resume,
about and home, up to four together, and the latest post. The post comes last,
so that the other lines stay in place while posts load. The first line is
chosen, and the file that is open is left out.

**While typing** it searches pages, projects and the posts published in the
current language, by name, file path and tag, and shows five at most. The best
match is chosen. If its name starts with the typed text, Tab accepts the rest.
Matched letters are green, and a match by tag shows the tag. A pasted address
of the site works too.

**No match:** "Nothing here matches ...". If the posts cannot be
loaded, pages and projects still work and a line says so.

**Keys and pointer:** arrows select, Enter opens, Escape clears the field and
then closes the view. Enter that confirms Japanese input must not open
anything. Hover selects, but only when the pointer really moves. The view over
a page also closes with a cross and a click on the background, returns focus to
where it was, and keeps the page behind it out of reach.

**Easter egg:** `:q` and the other ways out of vim (`:q!`, `:wq`, `:x`, ...) ask
in the browser's own dialog, then close the browser tab. Browsers refuse that
for most tabs a visitor opened; there the site gives way to a blank page, and
Back returns to it.

**Ways in:** Ctrl+P or Ctrl+K, a click on the path in the top bar, which gets
a small search icon, the `+` after the last tab, and a "search" button beside
"menu" on phones.

`/empty` exists in every language, is `noindex`, and is not in the sitemap. The
explorer marks no file there. If tabs are still open, for example after Back,
the strip shows them with none active.

## Hotkeys

| Keys | Action |
| --- | --- |
| Ctrl+P or Ctrl+K (Cmd on a Mac) | open or close the start view |
| Alt+W | close the tab |
| Alt+T | reopen the last closed tab |
| Alt+H | home |
| Alt+L | the latest post |

- Browsers keep Ctrl+W, Ctrl+T and Ctrl+Tab for themselves. Alt+Shift is also
  avoided, because Windows switches the keyboard layout with it.
- Keys are matched by position, so they work in a Ukrainian or Japanese layout.
  AltGr must not trigger them.
- Ctrl+P prints only on the resume. The browser menu still prints any page.

## Copy

| en | uk | ja |
| --- | --- | --- |
| Where to? | Куди далі? | どこへ行きますか？ |
| Reopen {name} | Знову відкрити: {name} | {name} をもう一度開く |
| Read the latest post: {title} | Останній допис: {title} | 最新の記事：{title} |
| Nothing here matches {query} | Нічого не знайдено за запитом {query} | 「{query}」に一致するものはありません |
| This site will now close. | Сайт зараз закриється. | サイトを閉じます。 |
| Posts could not be loaded. | Не вдалося завантажити дописи. | 記事を読み込めませんでした。 |
| search | пошук | 検索 |
| Close {name} | Закрити {name} | {name} を閉じる |

## Technical calls

- No new dependency. The dialog comes from Radix, which is already used. The
  matching and the list are written here, because the look and the inline
  completion are what matters and a palette library would only be fought.
- No change to the API. The site's own server hands the browser a small list of
  posts (address, title, tags), requested when the view is about to open,
  so ordinary pages do not grow. The API key stays on the server.
- Every page keeps its own `Shell`. The per-page `inactiveTabs` go away.
- Tab rules and matching are plain functions with their own tests. Component
  tests cover opening, closing, wheel click, the keyboard and focus.

## Left to the builder

Where the state lives in code, the ranking weights, how the strip is filled
before the first paint, and exact timings.

## Tried and dropped

Two other designs of the start view were built and compared: a rounded glass box
with a glow, icons and an address line, and a rounded `~/` field over a flat
glow. Both looked good alone, but not beside the square, monospaced editor.
