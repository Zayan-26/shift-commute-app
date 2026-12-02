import { BellOff, BellRing, CloudRain } from 'lucide-react'
import { AlertFeedbackBanner } from '../components/AlertFeedbackBanner'
import { WhyThisAlert } from '../components/WhyThisAlert'
import { OptionCard } from '../components/ui/OptionCard'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { useShift } from '../context/useShift'
import { MODES, formatCo2 } from '../data/modes'

/** Screen 3: rain-aware alert that changes when to walk, not whether to. */
export function RainAlertScreen() {
  const { preferences, alertResponse, respondToAlert } = useShift()
  const response =
    alertResponse && (alertResponse.action === 'remind' || alertResponse.action === 'not-today')
      ? alertResponse.action
      : null

  return (
    <div className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)] pb-[var(--safe-bottom)]">
      <ScreenHeader />

      <main className="flex flex-1 flex-col gap-4 px-4 pt-2 pb-6">
        <div className="flex flex-col gap-2 px-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-border bg-amber-fill px-3 py-1 text-sm font-bold text-amber-text">
            <CloudRain className="size-4" aria-hidden="true" />
            Weather · 80% chance
          </span>
          <p data-annotate="rain-source" className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink">
            <span className="inline-flex size-2 shrink-0 rounded-full bg-forest" aria-hidden="true" />
            <span>
              <span className="sr-only">Live forecast: </span>
              80% chance of rain at 08:50 · Met Office · 11°C
            </span>
          </p>
        </div>

        <div data-annotate="rain-timing" className="px-1">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
            80% chance of rain at 08:50
          </h1>
          <p className="mt-2 text-base text-ink">
            Your usual walk ends at 08:55. Leave 6 minutes earlier and you’ll stay dry.
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {preferences.allowedModes.walk && (
            <li>
              <OptionCard
                rank={1}
                mode="walk"
                title="Walk, leave 08:25"
                detail={`Arrive 08:49, dry · ${formatCo2(MODES.walk.co2Kg)}`}
                minutes={MODES.walk.minutes}
                status={{ tone: 'ok', label: 'Stay dry · free' }}
                highlighted
              />
            </li>
          )}
          {preferences.allowedModes.train && (
            <li>
              <OptionCard
                rank={2}
                mode="train"
                title="Train at 08:41"
                detail={`1 stop from Selly Oak · ${MODES.train.cost} · ${formatCo2(MODES.train.co2Kg)}`}
                minutes={MODES.train.minutes}
                highlighted={!preferences.allowedModes.walk}
              />
            </li>
          )}
        </ol>

        {response ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-forest bg-mint p-4 text-forest"
          >
            {response === 'remind' ? (
              <BellRing className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            ) : (
              <BellOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            )}
            <p className="text-base font-bold">
              {response === 'remind'
                ? 'Reminder set — we’ll nudge you at 08:25'
                : 'Okay — no more rain alerts this morning'}
            </p>
          </div>
        ) : (
          <div data-annotate="rain-actions" className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => respondToAlert('remind')}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover"
            >
              <BellRing className="size-5" aria-hidden="true" />
              Remind me at 08:25
            </button>
            <button
              type="button"
              onClick={() => respondToAlert('not-today')}
              className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
            >
              Not today
            </button>
          </div>
        )}

        <AlertFeedbackBanner />

        <WhyThisAlert scenario="rain-warning" />
      </main>
    </div>
  )
}
