import type { IntroTiming } from "./hero-intro.constants"
import type { introTimeline } from "./intro-timeline"

type Row = {
  left: number
  top: number
  bottom: number
  size: number
  /** the right edge and the time of each character */
  chars: { right: number; at: number }[]
}

/**
 * Types in the code lines before `overlay`, once per visit. The text itself is
 * never touched: covers in the page background lie over each row of it and
 * slide away behind a caret. So it is laid out, painted and readable from the
 * start, and only `transform` and `opacity` are animated.
 *
 * Runs from an inline script, before first paint: it must not use anything
 * outside itself. Hence `timeline` and `timing` as parameters.
 */
export function playIntro(
  overlay: HTMLElement,
  timeline: typeof introTimeline,
  timing: IntroTiming
) {
  const hero = overlay.previousElementSibling
  if (!hero || !overlay.animate) return
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  try {
    if (sessionStorage.getItem(timing.key)) return
    sessionStorage.setItem(timing.key, "1")
  } catch {
    // without storage it would play on every load
    return
  }

  const total = timing.typeMs + timing.tailMs
  let animations: Animation[] = []

  const clear = () => {
    animations.forEach((animation) => animation.cancel())
    animations = []
    overlay.replaceChildren()
  }

  const animate = (
    element: Element,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions
  ) => {
    const animation = element.animate(keyframes, { fill: "both", ...options })
    animation.pause()
    animations.push(animation)
    return animation
  }

  const add = (element: HTMLElement, box: Record<string, number>) => {
    element.style.position = "absolute"
    for (const side in box) element.style.setProperty(side, `${box[side]}px`)
    overlay.append(element)
    return element
  }

  /** Lays covers, caret and lit numbers over the hero, paused at the start. */
  const build = () => {
    clear()
    const origin = overlay.getBoundingClientRect()
    const range = document.createRange()

    const lines = Array.from(hero.children, (line) => {
      const [number, content] = Array.from(line.children)
      const chars: { text: string; rect: DOMRect; size: number }[] = []
      const nodes = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
      while (nodes.nextNode()) {
        const node = nodes.currentNode as Text
        const size = parseFloat(getComputedStyle(node.parentElement!).fontSize)
        for (let i = 0; i < node.data.length; i++) {
          range.setStart(node, i)
          range.setEnd(node, i + 1)
          const rect = range.getBoundingClientRect()
          // hidden on this screen, or a collapsed space
          if (rect.width) chars.push({ text: node.data[i], rect, size })
        }
      }
      return { number, chars, headline: !!content.querySelector("h1") }
    })

    const plan = timeline(
      lines.map(({ chars, headline }) => ({
        text: chars.map((char) => char.text).join(""),
        headline,
      })),
      timing
    )

    // a line is one row, or more where it wraps
    const rows: Row[] = []
    const moves: { at: number; x: number; row: Row }[] = []
    lines.forEach(({ chars }, l) => {
      let row: Row | undefined
      chars.forEach(({ rect, size }, c) => {
        const at = plan[l].times[c]
        const left = rect.left - origin.left
        const right = rect.right - origin.left
        if (!row || left < row.chars[row.chars.length - 1].right - 1) {
          row = {
            left,
            top: rect.top - origin.top,
            bottom: rect.bottom - origin.top,
            size,
            chars: [],
          }
          rows.push(row)
          if (c === 0) moves.push({ at: plan[l].start, x: left, row })
        }
        row.chars.push({ right, at })
        moves.push({ at, x: right, row })
      })
    })
    if (!rows.length) return false

    const hold = "steps(1, end)"

    rows.forEach((row, i) => {
      // neighbours meet halfway, so no part of a glyph shows between them
      const top = i ? (rows[i - 1].bottom + row.top) / 2 : row.top
      const next = rows[i + 1]
      const bottom = next ? (row.bottom + next.top) / 2 : row.bottom
      const left = row.left - 1
      const cover = document.createElement("div")
      cover.className = "bg-background"
      add(cover, {
        left,
        top,
        width: origin.width - left,
        height: bottom - top,
      })
      const last = row.chars.length - 1
      animate(
        cover,
        [
          { offset: 0, transform: "translateX(0)", easing: hold },
          ...row.chars.map(({ right, at }, c) => ({
            offset: at / total,
            transform:
              c === last ? "translateX(100%)" : `translateX(${right - left}px)`,
            easing: hold,
          })),
          { offset: 1, transform: "translateX(100%)" },
        ],
        { duration: total }
      )
    })

    lines.forEach(({ number }, l) => {
      const rect = number.getBoundingClientRect()
      if (!rect.width) return // phones have no line numbers
      const { start, times } = plan[l]
      animate(number, [{ opacity: 0 }, { opacity: 1 }], {
        delay: start,
        duration: 140,
        easing: "ease-out",
      })
      // the number of the line being typed is lit, like an editor's current line
      const lit = number.cloneNode(true) as HTMLElement
      lit.style.color = "var(--ol-accent)"
      add(lit, {
        left: rect.left - origin.left,
        top: rect.top - origin.top,
        width: rect.width,
      })
      const typing = times[times.length - 1] - start
      const duration = typing + 380
      animate(
        lit,
        [
          { offset: 0, opacity: 0, easing: "ease-out" },
          { offset: Math.min(60, typing) / duration, opacity: 1 },
          { offset: typing / duration, opacity: 1, easing: "ease-in-out" },
          { offset: 1, opacity: 0 },
        ],
        { delay: start, duration }
      )
    })

    const size = rows[0].size
    const height = size * 1.1
    const caret = document.createElement("div")
    caret.className = "bg-accent"
    caret.style.transformOrigin = "0 50%"
    add(caret, { left: 0, top: 0, width: size * 0.48, height })
    const place = ({ x, row }: (typeof moves)[number]) => {
      const y = (row.top + row.bottom - height) / 2
      return `translate(${x}px, ${y}px) scale(${row.size / size})`
    }
    animate(
      caret,
      [
        ...moves.map((move) => ({
          offset: move.at / total,
          transform: place(move),
          easing: hold,
        })),
        { offset: 1, transform: place(moves[moves.length - 1]) },
      ],
      { duration: total }
    )
    // solid while typing, then two blinks and a fade, as shares of the tail
    const blink = [
      [0.15, 1], [0.21, 0], [0.32, 0], [0.38, 1],
      [0.53, 1], [0.59, 0], [0.7, 0], [0.76, 1],
      [0.8, 1], [1, 0],
    ]
    animate(
      caret,
      [
        { offset: 0, opacity: 1 },
        ...blink.map(([share, opacity]) => ({
          offset: (timing.typeMs + share * timing.tailMs) / total,
          opacity,
          easing: "ease-in-out",
        })),
      ],
      { duration: total }
    ).onfinish = finish
    return true
  }

  let started: CSSNumberish | null = null
  let measured = ""
  const box = () => `${overlay.offsetWidth} ${overlay.offsetHeight}`

  /** Measures the text again and carries on from the same moment. */
  const rebuild = () => {
    measured = box()
    if (!build()) return finish()
    if (started === null) return
    for (const animation of animations) animation.startTime = started
  }

  // the text can still move while it types: a late font, a pane that arrives
  const resize = new ResizeObserver(() => {
    if (box() !== measured) rebuild()
  })
  // the reader is already busy
  const interrupts = ["keydown", "pointerdown"]
  const finish = () => {
    clear()
    resize.disconnect()
    document.fonts.removeEventListener("loadingdone", rebuild)
    interrupts.forEach((type) => removeEventListener(type, finish))
  }

  // cover the text right away; type once the font is in and the tab is seen
  measured = box()
  if (!build()) return
  resize.observe(overlay)
  document.fonts.addEventListener("loadingdone", rebuild)
  interrupts.forEach((type) => addEventListener(type, finish))

  const fonts = Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, timing.fontWaitMs)),
  ])
  const seen = new Promise<void>((resolve) => {
    const check = () => {
      if (document.hidden) return
      document.removeEventListener("visibilitychange", check)
      resolve()
    }
    document.addEventListener("visibilitychange", check)
    check()
  })
  Promise.all([fonts, seen]).then(() =>
    requestAnimationFrame(() => {
      // the reader ended it before it started
      if (!animations.length) return
      started = document.timeline.currentTime
      rebuild()
    })
  )
}
