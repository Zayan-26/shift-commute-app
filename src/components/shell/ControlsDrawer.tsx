import { SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useShift } from '../../context/useShift'
import { TriggerConsole } from '../console/TriggerConsole'
import { AnnotationNotes } from './AnnotationNotes'
import { ModeToggles } from './ModeToggles'

/** Floating "Controls" pill that opens the Trigger Console as a slide-up drawer. */
export function ControlsDrawer({ forcedFullscreen }: { forcedFullscreen: boolean }) {
  const { ui } = useShift()
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/80 px-4 text-sm font-semibold text-white shadow-lg backdrop-blur-md hover:bg-ink"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Controls
      </button>

      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close controls"
          onClick={close}
          className="absolute inset-0 h-full w-full cursor-default bg-pine/50"
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          inert={!open}
          className={`absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-3xl bg-canvas shadow-2xl transition-transform duration-300 ease-out ${
            open ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="flex items-center gap-3 border-b border-line px-5 pt-3 pb-3">
            <span
              className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-line"
              aria-hidden="true"
            />
            <h2 id={titleId} className="mt-2 text-lg font-bold text-ink">
              Live Data & Trigger Console
            </h2>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="mt-2 ml-auto inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-ink hover:bg-mint"
            >
              <X className="size-5" aria-hidden="true" />
              Close
            </button>
          </div>
          <div
            className="flex flex-col gap-6 overflow-y-auto px-5 pt-4"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }}
          >
            <ModeToggles
              showFullscreen={!forcedFullscreen}
              showDeckExport={!forcedFullscreen}
              layout="stack"
            />
            {ui.annotationMode && !ui.testMode && <AnnotationNotes />}
            <TriggerConsole onAction={() => setOpen(false)} />
          </div>
        </div>
      </div>
    </>
  )
}
