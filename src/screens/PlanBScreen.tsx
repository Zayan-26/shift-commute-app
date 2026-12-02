import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { AlertFeedbackBanner } from '../components/AlertFeedbackBanner'
import { WhyThisAlert } from '../components/WhyThisAlert'
import { OptionCard } from '../components/ui/OptionCard'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { Sheet } from '../components/ui/Sheet'
import { useShift } from '../context/useShift'
import { ALERT_ACTIONS } from '../data/alertActions'
import { planBOptions } from '../data/planB'

/** Screen 2: on-time alternatives after the 08:41 train is cancelled. */
export function PlanBScreen() {
  const { preferences, respondToAlert, navigate, pendingFeedback, dismissFeedback } = useShift()
  const [limeSheetOpen, setLimeSheetOpen] = useState(false)

  const options = planBOptions(preferences)
  const recommended = options.find((o) => o.onTime)

  /** Leaves the sheet; feedback already given here is not asked again on the next screen. */
  const leaveSheet = (to: 'home' | 'live-journey') => {
    setLimeSheetOpen(false)
    if (pendingFeedback?.helpful != null) dismissFeedback()
    navigate(to)
  }

  const act = (action: NonNullable<(typeof options)[number]['action']>) => {
    respondToAlert(action)
    if (action === 'book-lime') setLimeSheetOpen(true)
  }

  return (
    <div className="flex min-h-full flex-col bg-canvas pb-[var(--safe-bottom)]">
      <div className="border-b border-amber-border bg-amber-fill pt-[var(--safe-top)] pb-5">
        <ScreenHeader pillLabel="Live delay · National Rail · updated 1 min ago" onAmber />
        <div data-annotate="planb-reason" className="px-5 pt-2">
          <h1 className="text-[26px] leading-tight font-bold tracking-tight text-ink">
            Your 08:41 train is cancelled
          </h1>
          <p className="mt-2 text-base text-ink">
            The next one gets you in at 09:10, after your lecture starts. Here’s what gets you there
            on time:
          </p>
        </div>
      </div>

      <main className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-6">
        <WhyThisAlert scenario="train-cancelled" />
        <h2 className="sr-only">Options ranked by arrival time</h2>
        <ol data-annotate="planb-ranked" className="flex flex-col gap-3">
          {options.map((o, i) => {
            const isRecommended = o === recommended
            return (
              <li key={o.mode}>
                <OptionCard
                  rank={i + 1}
                  mode={o.mode}
                  title={o.title}
                  detail={o.detail}
                  minutes={o.minutes}
                  status={o.status}
                  highlighted={isRecommended}
                  studyError={o.onTime ? undefined : 'late-train'}
                  annotate={o.onTime ? undefined : 'planb-late'}
                >
                  {o.action && (
                    <button
                      type="button"
                      onClick={() => act(o.action!)}
                      className={
                        isRecommended
                          ? 'min-h-12 w-full rounded-xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover'
                          : 'min-h-12 w-full rounded-xl border border-forest bg-surface px-4 text-base font-semibold text-forest hover:bg-mint'
                      }
                    >
                      {ALERT_ACTIONS[o.action].label}
                    </button>
                  )}
                </OptionCard>
              </li>
            )
          })}
        </ol>

        {!recommended && (
          <p className="rounded-2xl border border-line bg-surface p-4 text-base text-ink">
            None of the ways you’ve switched on gets you there by 09:00. You can change these in
            Control.
          </p>
        )}

      </main>

      <Sheet open={limeSheetOpen} onClose={() => setLimeSheetOpen(false)} title="Lime reserved">
        <div className="flex flex-col gap-4">
          <div role="status" className="flex items-start gap-3 rounded-2xl bg-mint p-4 text-forest">
            <CircleCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-base font-bold">Lime reserved at Bournbrook Bay</p>
              <p className="text-base">2 min walk · ETA 08:48</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => leaveSheet('live-journey')}
              className="min-h-12 rounded-xl border border-forest bg-surface px-3 text-base font-semibold text-forest hover:bg-mint"
            >
              Open in Lime
            </button>
            <button
              type="button"
              onClick={() => leaveSheet('home')}
              className="min-h-12 rounded-xl bg-forest px-3 text-base font-semibold text-white hover:bg-forest-hover"
            >
              Done
            </button>
          </div>
          <AlertFeedbackBanner />
        </div>
      </Sheet>
    </div>
  )
}
