import { useCallback } from "react"

/**
 * A ref for a full-window element: keeps its content in the part of the window
 * that an on-screen keyboard leaves free, so that all of it can be scrolled to.
 */
export function useAboveKeyboard() {
  return useCallback((element: HTMLElement | null) => {
    const viewport = window.visualViewport
    if (!element || !viewport) return

    const fit = () => {
      // zoomed in by the visitor: that is not a keyboard
      const covered =
        viewport.scale === 1
          ? innerHeight - viewport.height - viewport.offsetTop
          : 0
      element.style.paddingBottom = covered > 0 ? `${covered}px` : ""
    }
    fit()
    viewport.addEventListener("resize", fit)
    viewport.addEventListener("scroll", fit)
    return () => {
      viewport.removeEventListener("resize", fit)
      viewport.removeEventListener("scroll", fit)
    }
  }, [])
}
