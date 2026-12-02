import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/**
 * Bottom sheet scoped to the phone screen. It is absolutely positioned against
 * the screen container (device frame or fullscreen shell), so it never spills
 * over the desktop console.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Close ${title}`}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-pine/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[88%] flex-col rounded-t-3xl bg-surface shadow-2xl"
      >
        <div className="flex items-center gap-2 px-5 pt-4 pb-2">
          <h2 id={titleId} className="text-lg font-bold text-ink">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-base font-semibold text-ink hover:bg-mint"
          >
            <X className="size-5" aria-hidden="true" />
            Close
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[calc(var(--safe-bottom)+16px)]">{children}</div>
      </div>
    </div>
  )
}
