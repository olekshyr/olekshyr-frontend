/** `sessionStorage`: tabs last as long as the browser tab. */
export const TABS_KEY = "tabs"

/**
 * Class names of a tab, shared with the script that draws it before hydration.
 */
export const TAB = {
  box: "group flex min-h-12 flex-none items-stretch border-t-2 border-r border-r-line text-label whitespace-nowrap",
  on: "border-t-accent bg-background text-foreground",
  off: "border-t-transparent text-muted hover:text-foreground",
  link: "flex items-center pl-6 text-inherit no-underline outline-offset-[-4px] max-sm:pl-4.5",
  /** drawn before the name: `blog/index.tsx` */
  folder: "order-first empty:hidden after:content-['/']",
  /** the cross; on touch screens always visible and large enough to hit */
  close:
    "my-auto mr-2 ml-1 grid size-7 flex-none cursor-pointer place-items-center text-muted hover:bg-hover hover:text-foreground pointer-coarse:mr-0 pointer-coarse:ml-0 pointer-coarse:size-11",
  closeOff:
    "opacity-55 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
} as const
