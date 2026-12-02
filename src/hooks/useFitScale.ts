import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Scales a fixed-size element (e.g. the 393×852 device frame) down to fit its
 * container while preserving exact proportions. Never scales above 1.
 */
export function useFitScale<T extends HTMLElement>(width: number, height: number, padding = 0) {
  const ref = useRef<T>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const availW = el.clientWidth - padding * 2
      const availH = el.clientHeight - padding * 2
      if (availW <= 0 || availH <= 0) return
      setScale(Math.min(1, availW / width, availH / height))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width, height, padding])

  return { ref, scale }
}
