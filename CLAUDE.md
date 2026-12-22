# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Next.js 16 (App Router, Cache Components, Turbopack) + React 19 + Tailwind 4 personal site for olekshyr.dev. Uses many APIs newer than training data (`proxy.ts` instead of middleware, `"use cache"`, `export const instant`, `ensureStatic`, global `PageProps<"/route">` / `LayoutProps` types). Check `node_modules/next/dist/docs/` before relying on memory.

This is a public repository: everything committed, including `docs/`, `mocks/` and the content in `lib/profile.ts`, is published. Keep keys in `.env.local` (git-ignored); `.env.example` only lists names.

## Commands

Package manager is pnpm.

- `pnpm dev` — dev server; needs a running API (`API_URL`, default `http://localhost:8080`) and `PUBLIC_API_KEY` in `.env.local` (see `.env.example`).
- `pnpm dev:mock` — starts the MSW-backed mock API on :8081 (`MOCK_API_PORT`) and runs `next dev` against it, with MyAnimeList mocked too. Use this when no backend is running.
- `pnpm build:mock` — `next build` against the mock API (the build prerenders blog pages, so it needs an API).
- `pnpm mock:api` — mock API alone.
- `pnpm test` — Vitest, once; `pnpm test:watch` while working; one file: `pnpm test lib/i18n.test.ts`.
- `pnpm lint` — ESLint (flat config, `eslint-config-next`).
- Type check: `pnpm exec next typegen && pnpm exec tsc --noEmit` (route types are generated). CI (`.github/workflows/ci.yml`) runs install, lint, type check, tests and `pnpm build:mock` on every push and pull request.

**Tests** sit next to the file they cover. `*.test.ts` is logic and runs in Node; `*.test.tsx` renders components with React Testing Library in happy-dom. API client tests run against `mocks/handlers.mjs` through `msw/node`. Async server components cannot be rendered in Vitest: keep logic out of them and test that. Test behaviour (URLs, links, filters, states), not styling.

## Architecture

**Locale routing.** Every page lives under `app/[lang]` (locales `en`, `uk`, `ja` in `lib/i18n.ts`). `proxy.ts` rewrites unprefixed URLs to `/en/...` and 308-redirects `/en/...` back to unprefixed, so English has no URL segment. Build links with `localePath(lang, path)` and metadata alternates with `localeAlternates`; never hardcode `/en`. `app/[lang]/layout.tsx` is the root layout (sets `<html lang>`). `app/[lang]/[...rest]` exists only so unknown URLs get `not-found.tsx` inside the locale layout. UI strings are in `lib/dictionary.ts` (`getDictionary(locale)`); the `uk`/`ja` objects are typed against `en`, so add every key to all three.

**Data sources.**
- `lib/api.ts` — server-only client for the separate Spring API ([olekshyr-dev-api](https://github.com/olekshyr/olekshyr-dev-api)). Sends the key header and `Accept-Language`; functions use `"use cache"` + `cacheLife("minutes")` + `cacheTag(POSTS_TAG)`. Post bodies come back as sanitized HTML; `lib/post-body.ts` adds h2 ids/outline.
- `lib/mal.ts` — server-only MyAnimeList v2 client for `/life/anime` (`MAL_CLIENT_ID`, `MAL_USERNAME`, overridable `MAL_API_URL`), cache tag `ANIME_TAG`.
- `lib/projects.ts`, `lib/resume.ts`, `lib/profile.ts` — static content, no API. `null`/empty values render as bracketed placeholders.

**API contracts not yet implemented by the backend** are specified in `docs/api-requirements-*.md`, and `mocks/handlers.mjs` implements them exactly. Change the doc first, then the mock, then the client. Fields added by those docs are optional in `lib/api.ts` types, and missing endpoints degrade gracefully (e.g. `getTags` returns `[]` on 404).

**Blog list URLs.** `lib/blog-view.ts` defines one canonical URL per view: `/blog[/tag/{tag}][/sort/oldest][/page/{n}]`. Defaults are never written; `parseBlogView` returns `null` (→ 404) for non-canonical forms. Build links with `blogViewPath`.

**Anime list URLs.** `lib/anime-view.ts` does the same for `/life/anime[/kind/{kind}][/status/{status}][/sort/{sort}][/page/{n}]`, 48 per page, and also filters and sorts (`selectAnime`), because MyAnimeList is loaded whole. On both lists, filtered and sorted views are blocked in `app/robots.ts`, `noindex`, and linked with `nofollow`; a view without entries is a 404, so never link to one.

**Rendering pattern for URL-dependent pages.** Routes whose validity depends on the URL (`blog/[...view]`, `life/anime/[...view]`, `blog/[slug]`, `projects/[slug]`, the catch-all) set `export const instant = false` and `ensureStatic = "navigation"` so they render in one piece and can return a real 404 instead of a streamed 200 shell. Cache Components requires `generateStaticParams` to return at least one entry, hence placeholder entries.

**UI.** The site is styled as a code editor: `components/site/shell.tsx` (top bar, file explorer, status bar with breadcrumbs; below `lg` the explorer and the language and theme switches move into a full-screen menu, `files-menu.tsx`), with pages mapped to fake files via `components/site/site-files.ts` (explorer list) and `lib/site-paths.ts` (`fileOf`, plus `closestPath` for 404 suggestions). `components/ui/` are shadcn (new-york, Radix) primitives; `components/site/` are shared site components.

**Open tabs.** `lib/editor-tabs.ts` holds the rules (pure): a tab is a *file*, so all views of the blog list share one. `components/site/open-tabs-store.ts` keeps the state in `sessionStorage` with locale-less paths. `EditorPane` (and the home page) passes its page's locale-less `path` to `OpenTabs`; do not hard-code tabs. The server renders only the page's own tab, and the inline script from `fill-tabs.ts` draws the stored ones before the first paint, so its markup must match `open-tab.tsx`. Closing the last tab goes to `/empty` (`noindex`, not in the sitemap).

**Start view.** `components/site/start/`: the search that fills `/empty` and opens over any page (Ctrl/Cmd+P, the path in the top bar, "search" on phones). `StartHost` in the root layout owns the overlay and all hotkeys (`hotkeys.ts`). Matching is in `lib/start-search.ts`; posts come from `app/api/posts/[lang]`, which keeps the API key on the server. A new page must be added to `siteEntries` in `start-entries.ts`. It is the only place with rounded corners.

The start view and the tab strip come in three designs (`lib/start-look.ts`): `path` (default), `glass` and `terminal`, picked with the switch in the start view and stored per browser. `use-start-search.ts` holds the behaviour of all; `start-path.tsx`, `start-glass.tsx` and `start-terminal.tsx` only draw it. Where only styles differ, use the `path:` and `terminal:` Tailwind variants, or `plain:` for both (their tabs are the same).

**Component files.** A component used by one page lives in `_components/` next to that page (`app/[lang]/blog/_components/`); `components/site/` is only for components shared by several pages, so move a component there when a second page needs it. The home page is in the `(home)` route group to have its own `_components/`; `app/[lang]/_components/` belongs to the root layout and the 404 page. One component per file; do not declare several in one. Constants a component relies on go in a `*.constants.ts` file next to it (`anime-card.tsx` -> `anime-card.constants.ts`), even a single one. Exceptions: exports Next.js reads from a route file (`metadata`, `instant`, `ensureStatic`, ...) stay there, and shadcn files in `components/ui/` keep their generated layout. Older files may not comply yet: bring a file in line when you change it, not in one sweep.

**Styling.** Tailwind 4 configured in CSS only (`app/globals.css`, no tailwind config file; loaded via the `@tailwindcss/turbopack` loader in `next.config.ts`). Design tokens are `--ol-*` variables exposed as Tailwind colors (`accent`, `line`, `raised`, `syntax-*`, etc.) — use those rather than raw colors; shadcn's `secondary`/`muted` colors are intentionally not exposed. Theme (`system`/`dark`/`light`) is set as `data-theme` on `<html>` by an inline head script (`lib/theme.ts`) before paint; dark is the default.
