import { ChevronDown, Info } from 'lucide-react'
import { useId, useState } from 'react'
import { useShift } from '../context/useShift'
import { SCENARIOS, type ScenarioId } from '../data/scenarios'

/**
 * "Why did I get this?" expandable pill: the exact rule that fired, then the
 * timetable, weather and live inputs it used.
 */
export function WhyThisAlert({ scenario }: { scenario?: ScenarioId }) {
  const { activeScenario, preferences } = useShift()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const meta = SCENARIOS[scenario ?? activeScenario]

  if (!meta.why) return null

  const settings = `${
    preferences.onlyWhenChanged ? 'Alerts only when your journey changes' : 'Daily leave-by reminders'
  }. ${preferences.nudgesSentToday} of ${preferences.nudgeBudget} alerts used today.`

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-base font-semibold text-forest hover:bg-mint"
      >
        <Info className="size-5" aria-hidden="true" />
        Why did I get this?
        <ChevronDown
          className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div id={panelId} hidden={!open} className="rounded-2xl border border-line bg-surface p-4">
        {meta.rule && <p className="text-base font-bold text-ink">{meta.rule}</p>}
        <p className="mt-3 text-sm font-bold tracking-wide text-ink-muted uppercase">Inputs used</p>
        <dl className="mt-1 divide-y divide-line">
          {[...meta.why, { label: 'Your settings', detail: settings }].map((input) => (
            <div key={input.label} className="py-2">
              <dt className="text-sm font-bold text-ink-muted">{input.label}</dt>
              <dd className="text-base text-ink">{input.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
