import { CircleCheck, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { useId } from 'react'
import { useShift } from '../context/useShift'
import { FEEDBACK_REASONS, FEEDBACK_REASON_LABELS } from '../context/shiftState'

/**
 * Screen 10: compact "Was this alert helpful?" card shown after the student
 * acts on or dismisses an alert. Answers are saved to app state.
 */
export function AlertFeedbackBanner({ className = '' }: { className?: string }) {
  const { pendingFeedback, submitFeedback, setFeedbackReason, dismissFeedback } = useShift()
  const reasonLabelId = useId()
  if (!pendingFeedback) return null

  const { helpful, reason } = pendingFeedback

  return (
    <section
      aria-label="Alert feedback"
      className={`rounded-2xl border border-line bg-surface p-4 text-ink shadow-sm ${className}`}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1" aria-live="polite">
          {helpful === null ? (
            <p className="pt-2 text-base font-bold">Was this alert helpful?</p>
          ) : (
            <p className="flex items-center gap-2 pt-2 text-base font-bold text-forest">
              <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
              Thanks — Shift will tune future alerts
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissFeedback}
          className="-mt-1 -mr-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-base font-semibold text-ink-muted hover:bg-canvas"
          aria-label="Dismiss feedback"
        >
          <X className="size-5" aria-hidden="true" />
          Dismiss
        </button>
      </div>

      {helpful === null && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => submitFeedback(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-forest bg-mint px-3 text-base font-semibold text-forest hover:bg-forest hover:text-white"
          >
            <ThumbsUp className="size-5" aria-hidden="true" />
            Helpful
          </button>
          <button
            type="button"
            onClick={() => submitFeedback(false)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-base font-semibold text-ink hover:bg-canvas"
          >
            <ThumbsDown className="size-5" aria-hidden="true" />
            Not helpful
          </button>
        </div>
      )}

      {helpful === false && (
        <div className="mt-3">
          <p id={reasonLabelId} className="text-base font-semibold text-ink-muted">
            What was off? (optional)
          </p>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-labelledby={reasonLabelId}
          >
            {FEEDBACK_REASONS.map((r) => {
              const selected = reason === r
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setFeedbackReason(r)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-base font-semibold ${
                    selected
                      ? 'border-forest bg-forest text-white'
                      : 'border-line bg-surface text-ink hover:bg-canvas'
                  }`}
                >
                  {selected && <CircleCheck className="size-4" aria-hidden="true" />}
                  {FEEDBACK_REASON_LABELS[r]}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
