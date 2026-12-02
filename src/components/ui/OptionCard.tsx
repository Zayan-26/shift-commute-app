import type { ReactNode } from 'react'
import type { TravelMode } from '../../data/modes'
import { ModeBadge } from './ModeBadge'
import { StatusBadge, type StatusTone } from './StatusBadge'

export interface OptionCardProps {
  mode: TravelMode
  title: string
  detail: string
  minutes: number
  status?: { tone: StatusTone; label: string }
  /** The recommended option gets a forest-green border. */
  highlighted?: boolean
  rank?: number
  children?: ReactNode
  /** Marks an option that counts as an error when tapped during a usability test. */
  studyError?: string
  /** Anchor for an Annotation Mode pin. */
  annotate?: string
}

export function OptionCard({
  mode,
  title,
  detail,
  minutes,
  status,
  highlighted = false,
  rank,
  children,
  studyError,
  annotate,
}: OptionCardProps) {
  return (
    <article
      className={`rounded-2xl bg-surface p-4 ${
        highlighted ? 'border-2 border-forest shadow-sm' : 'border border-line'
      }`}
      aria-label={rank ? `Option ${rank}: ${title}` : title}
      data-study-error={studyError}
      data-annotate={annotate}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <ModeBadge mode={mode} />
            {status && <StatusBadge tone={status.tone} label={status.label} />}
          </div>
          <h3 className="mt-2 text-lg leading-snug font-bold text-ink">{title}</h3>
          <p className="mt-0.5 text-base text-ink-muted">{detail}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-2xl leading-none font-bold text-ink tabular-nums">
            {minutes}
          </span>
          <span className="text-sm font-semibold text-ink-muted">min</span>
        </p>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </article>
  )
}
