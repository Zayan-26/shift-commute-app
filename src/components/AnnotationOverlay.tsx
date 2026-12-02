import { useEffect, useState, type RefObject } from 'react'
import { ANNOTATIONS } from '../data/annotations'
import type { ScreenId } from '../data/screens'

interface Pin {
  n: number
  top: number
  left: number
}

const PIN = 28

/**
 * Numbered pins over the phone screen, one per annotation, placed at the
 * top-right corner of the element tagged `data-annotate`. Rendered inside the
 * screen's scroll container so pins scroll with the content. Pins are purely
 * visual; the matching cards in the side panel carry the text.
 */
export function AnnotationOverlay({
  screen,
  containerRef,
}: {
  screen: ScreenId
  containerRef: RefObject<HTMLElement | null>
}) {
  const [pins, setPins] = useState<Pin[]>([])

  // A passive effect runs after the container's ref is attached, even on first mount.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let frame = 0

    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = container.getBoundingClientRect()
        // The device frame may be scaled with a CSS transform; convert back to layout pixels.
        const scale = container.offsetWidth ? box.width / container.offsetWidth : 1
        const width = container.clientWidth
        const next: Pin[] = []
        ANNOTATIONS[screen].forEach((a, i) => {
          const el = container.querySelector(`[data-annotate="${a.target}"]`)
          if (!el) return
          const r = el.getBoundingClientRect()
          if (r.width === 0 && r.height === 0) return
          const right = (r.right - box.left) / scale
          const top = (r.top - box.top) / scale + container.scrollTop
          next.push({
            n: i + 1,
            left: Math.min(Math.max(right - PIN + 6, 4), width - PIN - 4),
            top: Math.max(top - PIN / 2 + 2, 2),
          })
        })
        setPins((prev) =>
          prev.length === next.length &&
          prev.every((p, i) => p.n === next[i].n && p.top === next[i].top && p.left === next[i].left)
            ? prev
            : next,
        )
      })
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(container)
    if (container.firstElementChild) ro.observe(container.firstElementChild)
    const mo = new MutationObserver(measure)
    mo.observe(container, { childList: true, subtree: true, characterData: true })
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      mo.disconnect()
    }
  }, [screen, containerRef])

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20" aria-hidden="true">
      {pins.map((p) => (
        <span
          key={p.n}
          className="absolute flex items-center justify-center rounded-full bg-amber-text text-base font-bold text-white shadow-[0_0_0_2px_#fff,0_2px_6px_rgba(13,35,27,0.35)]"
          style={{ top: p.top, left: p.left, width: PIN, height: PIN }}
        >
          {p.n}
        </span>
      ))}
    </div>
  )
}
