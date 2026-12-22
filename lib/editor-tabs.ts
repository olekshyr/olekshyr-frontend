/**
 * The open tabs of the editor frame. Pure rules: where they are kept and shown
 * is up to `components/site/open-tabs-store.ts` and `open-tabs.tsx`.
 */

/** A tab stands for a file. Several URLs can show the same file. */
export type OpenTab = {
  /** `blog/index.tsx` */
  file: string
  /** the locale-less URL last seen in it: `/blog`, `/blog/page/2` */
  path: string
}

export type TabsState = {
  tabs: OpenTab[]
  /** the file of the open tab */
  active: string | null
  /** files by last use, the latest first */
  recent: string[]
  /** closed tabs, the last closed one last */
  closed: OpenTab[]
  /** what the page shows: a file, the 404 page or the empty editor */
  at: "file" | "missing" | "empty"
  /** a file that was just closed and whose page is still on screen */
  leaving: string | null
}

export const NO_TABS: TabsState = {
  tabs: [],
  active: null,
  recent: [],
  closed: [],
  at: "file",
  leaving: null,
}

/** The page shown when no file is open. */
export const EMPTY_PATH = "/empty"

const CLOSED_LIMIT = 10

/** The file a locale-less URL shows: `/blog/tag/java` -> `blog/index.tsx`. */
export function openFileOf(path: string): string {
  const parts = path.split("/").filter(Boolean)
  if (parts.length === 0) return "home.tsx"
  // `/blog/{slug}` is a post; a view of the list has two or more segments
  if (parts[0] === "blog" && parts.length !== 2) return "blog/index.tsx"
  if (parts.length === 1 && parts[0] === "projects") return "projects/index.tsx"
  if (parts[0] === "life" && parts[1] === "anime") return "life/anime.md"
  return `${parts.join("/")}.md`
}

const without = (tabs: OpenTab[], file: string) =>
  tabs.filter((tab) => tab.file !== file)

/** Opens a file next to the active tab, or switches to its tab. */
export function openTab(state: TabsState, tab: OpenTab): TabsState {
  const tabs = [...state.tabs]
  const at = tabs.findIndex(({ file }) => file === tab.file)
  if (at >= 0) {
    tabs[at] = tab
  } else {
    const active = tabs.findIndex(({ file }) => file === state.active)
    tabs.splice(active >= 0 ? active + 1 : tabs.length, 0, tab)
  }
  return {
    tabs,
    active: tab.file,
    recent: [tab.file, ...state.recent.filter((file) => file !== tab.file)],
    closed: without(state.closed, tab.file),
    at: "file",
    leaving: null,
  }
}

/** A new state, and the URL to go to when the page on screen was closed. */
export type Closed = { state: TabsState; goTo: string | null }

/** Closes a tab. After the active one its right neighbour opens, or the left. */
export function closeTab(state: TabsState, file: string): Closed {
  const index = state.tabs.findIndex((tab) => tab.file === file)
  if (index < 0) return { state, goTo: null }

  const tabs = without(state.tabs, file)
  const wasActive = state.active === file
  const next = wasActive
    ? (tabs[index] ?? tabs[index - 1] ?? null)
    : (tabs.find((tab) => tab.file === state.active) ?? null)
  const onScreen = wasActive && state.at === "file"

  return {
    state: {
      ...state,
      tabs,
      active: next?.file ?? null,
      recent: state.recent.filter((recent) => recent !== file),
      closed: [...without(state.closed, file), state.tabs[index]].slice(
        -CLOSED_LIMIT
      ),
      leaving: onScreen ? file : state.leaving,
    },
    goTo: onScreen ? (next?.path ?? EMPTY_PATH) : null,
  }
}

/** Closes what is on screen: the active tab, or the 404 page. */
export function closeCurrent(state: TabsState): Closed {
  if (state.at === "empty") return { state, goTo: null }
  if (state.at === "file" && state.active) return closeTab(state, state.active)
  const back = state.tabs.find((tab) => tab.file === state.active)
  return { state, goTo: back?.path ?? EMPTY_PATH }
}

/** Forgets a tab whose page turned out not to exist. */
export function dropTab(state: TabsState, file: string): TabsState {
  const { state: closed } = closeTab(state, file)
  return {
    ...closed,
    closed: without(closed.closed, file),
    at: "missing",
    leaving: null,
  }
}

/** The empty editor is on screen. */
export const showEmpty = (state: TabsState): TabsState => ({
  ...state,
  active: null,
  at: "empty",
  leaving: null,
})

export const nameOf = (file: string) => file.slice(file.lastIndexOf("/") + 1)

/**
 * The folder shown beside a tab's name when another open file has the same
 * name: `index.tsx blog`. Empty when the name is enough.
 */
export function folderOf(file: string, tabs: OpenTab[]): string {
  const name = nameOf(file)
  const shared = tabs.some(
    (tab) => tab.file !== file && nameOf(tab.file) === name
  )
  return shared ? file.slice(0, -name.length - 1) : ""
}

const isTab = (value: unknown): value is OpenTab => {
  const { file, path } = (value ?? {}) as Partial<OpenTab>
  return (
    typeof path === "string" && /^\/(?!\/)/.test(path) && file === openFileOf(path)
  )
}

/** Reads a stored state. Anything unexpected in it is left out. */
export function parseTabs(json: string | null): TabsState {
  try {
    const stored = JSON.parse(json ?? "") as Partial<TabsState>
    const tabs = (stored.tabs ?? []).filter(isTab)
    const has = (file: unknown) => tabs.some((tab) => tab.file === file)
    return {
      ...NO_TABS,
      tabs,
      active: has(stored.active) ? (stored.active ?? null) : null,
      recent: (stored.recent ?? []).filter(has),
      closed: (stored.closed ?? []).filter(isTab),
    }
  } catch {
    return NO_TABS
  }
}
