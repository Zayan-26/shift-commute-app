import { CircleCheck, Clock, Leaf, Minus, Pencil, Plus, PoundSterling, Target } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { ModeIcon } from '../components/ui/ModeBadge'
import { TabBar } from '../components/ui/TabBar'
import { useShift } from '../context/useShift'
import type { TravelMode } from '../data/modes'

const WEEK: { mode: TravelMode; label: string; count: number }[] = [
  { mode: 'walk', label: 'Walk', count: 6 },
  { mode: 'train', label: 'Train', count: 3 },
  { mode: 'lime', label: 'Lime', count: 1 },
  { mode: 'car', label: 'Taxi', count: 0 },
]

const TAXIS_USED = 0

function WeekChart() {
  const max = Math.max(...WEEK.map((w) => w.count), 1)
  return (
    <figure data-annotate="recap-chart" className="rounded-2xl border border-line bg-surface p-4">
      <figcaption id="week-chart" className="text-base font-bold text-ink">
        Your 10 journeys this week
      </figcaption>
      <ul aria-labelledby="week-chart" className="mt-3 grid h-44 grid-cols-4 items-end gap-3">
        {WEEK.map((w) => (
          <li key={w.mode} className="flex h-full flex-col items-center justify-end gap-1">
            <span className="text-base font-bold text-ink tabular-nums">
              {w.count} <span className="sr-only">journeys by </span>
              <span className="font-semibold">{w.label}</span>
            </span>
            <span
              aria-hidden="true"
              className={`w-full rounded-t-lg ${w.count ? 'bg-forest' : 'border border-dashed border-line'}`}
              style={{ height: `${Math.max((w.count / max) * 100, 4)}%` }}
            />
            <ModeIcon mode={w.mode} className="mt-1 size-4 text-ink-muted" />
          </li>
        ))}
      </ul>
    </figure>
  )
}

function GoalCard() {
  const { preferences, updatePreferences } = useShift()
  const [editing, setEditing] = useState(false)
  const goal = preferences.monthlyTaxiGoal

  return (
    <section aria-labelledby="goal-heading" className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        <Target className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 id="goal-heading" className="text-base font-bold text-ink">
            My goal: Fewer than {goal} {goal === 1 ? 'taxi' : 'taxis'} this month
          </h2>
          <p className="text-base text-ink-muted">{TAXIS_USED} used</p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-base font-semibold text-forest hover:bg-mint"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit
          </button>
        )}
      </div>
      {editing && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updatePreferences({ monthlyTaxiGoal: Math.max(1, goal - 1) })}
              disabled={goal <= 1}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-base font-semibold text-forest hover:bg-mint disabled:opacity-40"
            >
              <Minus className="size-5" aria-hidden="true" />
              Lower
            </button>
            <span className="flex-1 text-center text-base font-bold text-ink" aria-live="polite">
              Fewer than {goal}
            </span>
            <button
              type="button"
              onClick={() => updatePreferences({ monthlyTaxiGoal: Math.min(10, goal + 1) })}
              disabled={goal >= 10}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-base font-semibold text-forest hover:bg-mint disabled:opacity-40"
            >
              <Plus className="size-5" aria-hidden="true" />
              Raise
            </button>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="min-h-11 rounded-xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover"
          >
            Save goal
          </button>
        </div>
      )}
    </section>
  )
}

/** Screen 8: light weekly recap. No points, streaks or leaderboards. */
export function RecapScreen() {
  const { updatePreferences } = useShift()
  const [learning, setLearning] = useState<'ask' | 'switched' | 'kept'>('ask')

  return (
    <div className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)]">
      <ScreenHeader showBack={false} />

      <main className="flex flex-1 flex-col gap-4 px-4 pt-2 pb-6">
        <div data-annotate="recap-headline" className="px-1">
          <p className="text-sm font-bold tracking-wide text-ink-muted uppercase">This week</p>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
            On time for 9 of 10 lectures
          </h1>
        </div>

        <WeekChart />

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <Clock className="size-5 text-forest" aria-hidden="true" />
            <p className="mt-2 text-xl font-bold text-ink">24 min saved</p>
            <p className="text-base text-ink-muted">vs your usual week</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <PoundSterling className="size-5 text-forest" aria-hidden="true" />
            <p className="mt-2 text-xl font-bold text-ink">£7.80 saved</p>
            <p className="text-base text-ink-muted">vs last week’s taxi</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 px-1 text-base text-ink-muted">
          <Leaf className="size-4" aria-hidden="true" />
          0.5 kg CO₂ avoided
        </p>

        <section data-annotate="recap-learning" aria-labelledby="learning" className="rounded-2xl border-2 border-forest bg-surface p-4">
          <h2 id="learning" className="text-base font-bold text-ink">
            Your train was late 2 times — Walking got you in on time every day.
          </h2>
          {learning === 'ask' ? (
            <>
              <p className="mt-1 text-base text-ink">Make walking your default when it’s dry?</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updatePreferences({ usualMode: 'walk' })
                    setLearning('switched')
                  }}
                  className="min-h-12 rounded-xl bg-forest px-3 text-base font-semibold text-white hover:bg-forest-hover"
                >
                  Switch default
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updatePreferences({ usualMode: 'train' })
                    setLearning('kept')
                  }}
                  className="min-h-12 rounded-xl border border-line bg-surface px-3 text-base font-semibold text-ink hover:bg-canvas"
                >
                  Keep train
                </button>
              </div>
            </>
          ) : (
            <p role="status" className="mt-2 flex items-start gap-2 text-base font-semibold text-forest">
              <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {learning === 'switched'
                ? 'Done. Walking is your default on dry days.'
                : 'No problem. The train stays your default.'}
            </p>
          )}
        </section>

        <GoalCard />
      </main>

      <TabBar />
    </div>
  )
}
