# olekshyr-frontend

The frontend of [olekshyr.dev](https://olekshyr.dev): a personal site with a blog, projects, resume and an anime/manga list, styled as a code editor. Available in English, Ukrainian and Japanese.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4 and shadcn/ui (Radix).

## Getting started

Requires Node.js and [pnpm](https://pnpm.io).

```bash
pnpm install
```

### Without the backend

Runs a mock API (MSW, on port 8081) and the dev server against it. MyAnimeList is mocked too, so no env vars are needed.

```bash
pnpm dev:mock
```

### With the backend

The blog needs the [olekshyr.dev API](https://github.com/olekshyr/olekshyr-dev-api) (Spring). Copy `.env.example` to `.env.local` and fill it in:

| Variable | Purpose |
| --- | --- |
| `PUBLIC_API_KEY` | the API's public key (server-side only) |
| `API_URL` | API base URL, defaults to `http://localhost:8080` |
| `MAL_CLIENT_ID` | MyAnimeList client id, for `/life/anime` ([create one](https://myanimelist.net/apiconfig)) |
| `MAL_USERNAME` | the account whose public lists are shown |

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | dev server |
| `pnpm dev:mock` | mock API + dev server |
| `pnpm build` | production build (prerenders blog pages, so the API must be reachable) |
| `pnpm build:mock` | production build against the mock API |
| `pnpm start` | serve the production build |
| `pnpm mock:api` | mock API only |
| `pnpm lint` | ESLint |
| `pnpm test` | unit and component tests (Vitest, happy-dom) |
| `pnpm test:watch` | the same, re-run on change |

Type check: `pnpm exec next typegen && pnpm exec tsc --noEmit` (route types are generated, not committed).

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request: frozen install, lint, type check, tests and `pnpm build:mock`. It needs no secrets, since the build uses the mock API.

## Deploying to Vercel

Import the repository as a Next.js project, then set these environment variables for Production and Preview:

| Variable | Value |
| --- | --- |
| `API_URL` | `https://api.olekshyr.dev` |
| `PUBLIC_API_KEY` | the production API's public key |
| `MAL_CLIENT_ID`, `MAL_USERNAME` | as in `.env.example` |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1`, so Vercel uses the pnpm version in `packageManager` |

The build prerenders blog pages, so the API must be reachable with that key while Vercel builds; otherwise the deployment fails and the previous one stays live. Node.js is pinned to 24 by `engines` in `package.json`, the same version CI uses.

Keep the domain on its current DNS host and add the records Vercel shows there: moving the nameservers to Vercel would end the email forwarding set up at the registrar.

## Project layout

- `app/[lang]/` — every page, one per locale. `proxy.ts` serves English without a URL prefix (`/blog`) and the other locales prefixed (`/uk/blog`, `/ja/blog`).
- `_components/` next to a page — components only that page uses.
- `components/site/` — components shared by several pages; `components/ui/` — shadcn primitives.
- `lib/` — API and MyAnimeList clients, i18n and UI strings, static content (projects, resume, profile).
- `mocks/` — the mock API.
- `docs/` — API requirements the backend does not implement yet. The mock implements them exactly.
