import { ChevronLeft } from 'lucide-react'
import { useShift } from '../../context/useShift'

interface ScreenHeaderProps {
  showBack?: boolean
  /** Overrides the freshness pill text, e.g. "Live delay · updated 1 min ago". */
  pillLabel?: string
  /** Pill sits on an amber surface. */
  onAmber?: boolean
}

/** Back button (when there is history) and the live-data freshness pill. */
export function ScreenHeader({ showBack = true, pillLabel, onAmber = false }: ScreenHeaderProps) {
  const { canGoBack, goBack, feed } = useShift()

  return (
    <header className="flex items-center gap-1 px-2 pt-2">
      {showBack && canGoBack ? (
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-11 items-center gap-0.5 rounded-full pr-3 pl-1 text-base font-semibold text-forest hover:bg-mint"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          Back
        </button>
      ) : (
        <span className="min-h-11 min-w-11" aria-hidden="true" />
      )}
      <span
        className={
          feed.status === 'live' && !onAmber
            ? 'mr-3 ml-auto rounded-2xl text-right leading-snug bg-mint px-3 py-1 text-sm font-semibold text-forest'
            : onAmber
              ? 'mr-3 ml-auto rounded-2xl text-right leading-snug border border-amber-border bg-surface px-3 py-1 text-sm font-semibold text-amber-text'
              : 'mr-3 ml-auto rounded-2xl text-right leading-snug border border-amber-border bg-amber-fill px-3 py-1 text-sm font-semibold text-amber-text'
        }
      >
        {feed.status === 'live' && pillLabel ? pillLabel : feed.label}
      </span>
    </header>
  )
}
