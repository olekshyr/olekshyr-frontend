/**
 * The designs of the start view and the tab strip: `path`, a rounded `~/`
 * prompt over a glow; `glass`, a chat-like box; `terminal`, a menu in a
 * command line. `terminal` shares its tabs with `path`.
 */
export const START_LOOKS = ["path", "glass", "terminal"] as const
export type StartLook = (typeof START_LOOKS)[number]

export const START_LOOK_KEY = "start-look"

/** Any stored text as a design; `path` is the default. */
export const startLookOf = (value: string | null | undefined): StartLook =>
  START_LOOKS.find((look) => look === value) ?? "path"

/**
 * Runs in <head> before first paint, like the theme script: the default leaves
 * no trace, another design becomes `data-start-look` on <html>.
 */
export const START_LOOK_SCRIPT = `(function(){try{var l=localStorage.getItem("${START_LOOK_KEY}");if(l==="glass"||l==="terminal")document.documentElement.dataset.startLook=l}catch(e){}})()`
