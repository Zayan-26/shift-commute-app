import { StickyNote } from 'lucide-react'
import { useShift } from '../../context/useShift'
import { ANNOTATIONS } from '../../data/annotations'
import { SCREENS } from '../../data/screens'

function Row({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <dt className="text-sm font-bold tracking-wide text-amber-text uppercase">{label}</dt>
      <dd className="text-sm text-ink">{text}</dd>
    </div>
  )
}

/**
 * Finding → Design choice → Principle cards for the current screen, numbered
 * to match the pins on the phone in Annotation Mode.
 */
export function AnnotationNotes({ className = '' }: { className?: string }) {
  const { currentScreen } = useShift()
  const meta = SCREENS[currentScreen]

  return (
    <aside aria-label={`Design notes for ${meta.title}`} className={`flex flex-col gap-3 ${className}`}>
      <div>
        <p className="flex items-center gap-2 text-sm font-bold tracking-wide text-amber-text uppercase">
          <StickyNote className="size-4" aria-hidden="true" />
          Design notes
        </p>
        <h2 className="text-lg font-bold text-ink">{meta.title}</h2>
        <p className="text-sm text-ink-muted">{meta.purpose}</p>
      </div>
      <ol className="flex flex-col gap-2.5">
        {ANNOTATIONS[currentScreen].map((a, i) => (
          <li
            key={a.target}
            className="flex gap-3 rounded-2xl border border-amber-border bg-amber-fill p-3"
          >
            <span
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-text text-sm font-bold text-white"
              aria-label={`Pin ${i + 1}`}
            >
              {i + 1}
            </span>
            <dl className="flex min-w-0 flex-col gap-1.5">
              <Row label="Finding" text={a.finding} />
              <Row label="Design choice" text={a.designChoice} />
              <Row label="Principle" text={a.principle} />
            </dl>
          </li>
        ))}
      </ol>
    </aside>
  )
}
