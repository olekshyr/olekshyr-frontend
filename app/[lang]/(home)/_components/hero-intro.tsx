"use client"

import { useLayoutEffect, useRef } from "react"

import { INTRO } from "./hero-intro.constants"
import { introTimeline } from "./intro-timeline"
import { playIntro } from "./play-intro"

/**
 * The typing intro over the code lines before the `data-intro` element. On a
 * page load an inline script starts it before first paint, without waiting for
 * hydration; after a client-side navigation, where inline scripts do not run,
 * the effect does. Whichever comes first sets a flag on `window`,
 * so it plays once per page load and not on every return to the home page.
 *
 * Place it right after the element that holds the whole page: the browser may
 * paint once the script has run, and what it parses later would shift the page.
 */
export function HeroIntro() {
  const script = useRef<HTMLScriptElement>(null)

  useLayoutEffect(() => {
    const overlay =
      script.current?.previousElementSibling?.querySelector<HTMLElement>(
        "[data-intro]"
      )
    if (overlay) playIntro(overlay, introTimeline, INTRO)
  }, [])

  return (
    <script
      ref={script}
      // a data block in the browser, where React would not run it; see ThemeScript
      type={typeof window === "undefined" ? undefined : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html:
          typeof window === "undefined"
            ? `(${playIntro})(document.currentScript.previousElementSibling.querySelector("[data-intro]"),${introTimeline},${JSON.stringify(INTRO)})`
            : "",
      }}
    />
  )
}
