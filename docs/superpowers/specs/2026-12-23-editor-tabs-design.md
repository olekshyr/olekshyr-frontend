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
| **A full-page view with a centred field and suggestions below (picked)** | Calm, and the same view serves `/empty`. It hides the page while open. |
| A dense list with a preview pane, as in code editors | Shows more at once, but was rejected as the wrong feel. |
| A small floating card | Keeps the page in sight, but reads as a popup. |

## Tabs

- A tab stands for a **file**, not an address. `/blog`, `/blog/page/2` and
  `/blog/tag/java` are one tab, which reopens the view last seen in it. The
  anime list works the same way.
- A new tab goes to the right of the active one. Opening a file that already
  has a tab switches to it.
- Two open files with the same name also show their folder: `index.tsx blog`,
  `index.tsx projects`.
- Closing the active tab opens its right neighbour, or else the left one.
  Closing the last one opens `/empty`. Closing another tab leaves the page as
  it is.
- The cross shows on the active tab, on hover and on keyboard focus. On touch
  screens it is always there. The strip scrolls sideways, and the active tab is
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
window from any page. From top to bottom:

1. A chat-style box with a soft glow behind it, green into teal on dark and
   green into yellow on light. The first line is the field, "Where to?". The
   second shows the address that Enter will open (`olekshyr.dev/about`) and a
   round-cornered button with an arrow, filled once there is somewhere to go.
2. Up to six suggestions on the open page: icon, name, and a muted note.

**Before typing** it suggests, up to five: reopen the last closed tab, open
tabs by last use, the latest post, home, projects, about. Nothing is selected,
and the file that is open is left out.

**While typing** it searches pages, projects and the posts published in the
current language, by name, file path and tag. The best match is selected. If its name starts with the
typed text, the rest is shown dimmed in the field and Tab accepts it. Matched
letters stand out, and a match by tag shows the tag. A pasted address of the
site works too. The box does not move as results change.

**No match:** "Nothing here matches ...", with what can be searched. If the posts
cannot be loaded, pages and projects still work and a line says so.

**Keys and pointer:** arrows select, Enter opens, Escape clears the field and
then closes the view. Enter that confirms Japanese input must not open
anything. Hover selects, but only when the pointer really moves. The view over
a page also closes with a cross and a click on the background, returns focus to
where it was, and keeps the page behind it out of reach.

**Look:** Onest for reading text, JetBrains Mono for addresses and file names,
the site's colours in both themes. The start view has rounded corners, the one
exception to the site's square ones. It opens with one short movement: the box
rises and the glow spreads. With reduced motion it just appears.

**Ways in:** Ctrl+P, a click on the path in the top bar, which gets a small
search icon, and a "search" button beside "menu" on phones.

`/empty` exists in every language, is `noindex`, and is not in the sitemap. The
explorer marks no file there. If tabs are still open, for example after Back,
the strip shows them with none active.

## Hotkeys

| Keys | Action |
| --- | --- |
| Ctrl+P (Cmd+P) | open or close the start view |
| Alt+W | close the tab |
| Alt+T | reopen the last closed tab |
| Alt+H | home |
| Alt+L | the latest post |

- Browsers keep Ctrl+W, Ctrl+T and Ctrl+Tab for themselves. Alt+Shift is also
  avoided, because Windows switches the keyboard layout with it.
- Keys are matched by position, so they work in a Ukrainian or Japanese layout.
  AltGr must not trigger them.
- Ctrl+P no longer prints. The browser menu still does.
- Macs show the Mac symbols. Phones show no hotkeys.

## Copy

| en | uk | ja |
| --- | --- | --- |
| Where to? | Куди далі? | どこへ行きますか？ |
| Type a page, a post or a tag | Введіть сторінку, допис або тег | ページ、記事、タグを入力 |
| Reopen {name} | Знову відкрити: {name} | {name} をもう一度開く |
| Read the latest post: {title} | Останній допис: {title} | 最新の記事：{title} |
| open tab | відкрита вкладка | 開いているタブ |
| Nothing here matches {query} | Нічого не знайдено за запитом {query} | 「{query}」に一致するものはありません |
| Try a page name, a post title or a tag. | Спробуйте назву сторінки, допису або тег. | ページ名、記事のタイトル、タグで試してください。 |
| Posts could not be loaded. | Не вдалося завантажити дописи. | 記事を読み込めませんでした。 |
| search | пошук | 検索 |
| Close {name} | Закрити {name} | {name} を閉じる |

## Technical calls

- No new dependency. The dialog comes from Radix, which is already used. The
  matching and the list are written here, because the look and the inline
  completion are what matters and a palette library would only be fought.
- No change to the API. The site's own server hands the browser a small list of
  posts (address, title, date, tags), requested when the view is about to open,
  so ordinary pages do not grow. The API key stays on the server.
- Every page keeps its own `Shell`. The per-page `inactiveTabs` go away.
- Tab rules and matching are plain functions with their own tests. Component
  tests cover opening, closing, wheel click, the keyboard and focus.

## Left to the builder

Where the state lives in code, the ranking weights, how the strip is filled
before the first paint, exact timings, and the icons beyond those in the
mockup.

## Second design

Added after the first version was tried. The view described above is now the
`glass` design; the default is `path`, drawn after the site's design canvas:

- One line: a green `~/`, the field, and a round arrow button. No hint line, no
  inline completion, no icons. A flat green glow, and a green ring on focus.
- Up to four suggestions before typing (the last closed tab, then blog,
  projects, resume, about, home) and five matches, each with its file address.
- Nothing found: "No page matches that." and a "Clear and start over" button.
- Tabs: the cross is always visible, equal names show their path
  (`blog/index.tsx`), and a `+` after the last tab opens the start view.
- Ctrl+P is left to the browser on the resume, for printing. Ctrl+K opens the
  start view in every design.
- The canvas shows a large monogram above the field; it was left out on purpose.

## Third design

`terminal` keeps the tabs, suggestions and shortcuts of `path`, drawn like a
menu in a command line: monospace text only, no box, glow, icons or rounded
corners.

- It fills its window from the top left corner, like a terminal, instead of
  sitting in the middle. Over a page, the close button ends the first line.
- The field is a line between two rules: `>`, the text, a block cursor and the
  rest of the name in grey, which Tab accepts. The cursor is solid while you
  type and blinks after a pause.
- The first line is chosen from the start. The chosen line has a green `>` and
  a faint background to both edges, like the current line of an editor.
- Matched letters are green. Before typing, the latest post comes last, so that
  the other lines stay in place while posts load.
- A dim line under the list names the keys; touch screens do not show it.

## The switch

Three small buttons at the bottom of the start view pick the design. The choice
is stored in the browser and applies before the first paint.
