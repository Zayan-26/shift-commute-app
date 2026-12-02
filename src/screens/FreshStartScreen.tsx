import { Check, House } from 'lucide-react'
import { ModeBadge } from '../components/ui/ModeBadge'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TabBar } from '../components/ui/TabBar'
import type { TrialRouteId } from '../context/shiftState'
import { useShift } from '../context/useShift'

interface TrialRoute {
  id: TrialRouteId
  title: string
  detail: string
  /** Arrival reliability shown once the route has been tried. */
  reliability: { onTime: number; days: number }
}

const ROUTES: TrialRoute[] = [
  {
    id: 'walk',
    title: 'Week 1: Walk',
    detail: 'Via Bournbrook · 24 min · Mon–Wed',
    reliability: { onTime: 3, days: 3 },
  },
  {
    id: 'lime',
    title: 'Week 1: Lime e-bike',
    detail: '12 min · £2.10 · Thu–Fri',
    reliability: { onTime: 2, days: 2 },
  },
  {
    id: 'train',
    title: 'Week 2: Train, 1 stop',
    detail: '17 min · £3.10 · Mon–Fri',
    reliability: { onTime: 4, days: 5 },
  },
]

const NUMBER_WORDS = ['none', 'one', 'two', 'three']

/** Screen 7: two-week route trial after a move. */
export function FreshStartScreen() {
  const { preferences, trial, setTrialStatus, toggleTrialRoute } = useShift()
  const routes = ROUTES.filter((r) => preferences.allowedModes[r.id])
  const active = trial.status === 'active'
  const triedCount = routes.filter((r) => trial.tried.includes(r.id)).length
  const allTried = active && routes.length > 0 && triedCount === routes.length

  const best = routes
    .filter((r) => trial.tried.includes(r.id))
    .sort(
      (a, b) =>
        b.reliability.onTime / b.reliability.days - a.reliability.onTime / a.reliability.days,
    )[0]

  return (
    <div className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)]">
      <ScreenHeader showBack={false} />

      <main className="flex flex-1 flex-col gap-4 px-4 pt-2 pb-6">
        <div className="flex flex-col gap-2 px-1">
          <span data-annotate="fresh-pill" className="inline-flex w-fit items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-sm font-bold text-forest">
            <House className="size-4" aria-hidden="true" />
            New home spotted
          </span>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
            New place, new routine?
          </h1>
          <p className="text-base text-ink">
            The first few weeks are the easiest time to find a better way in. Try these{' '}
            {NUMBER_WORDS[routes.length] ?? routes.length} over the next two weeks, and we’ll tell
            you which suited you best.
          </p>
        </div>

        {active && (
          <section aria-labelledby="trial-progress" className="rounded-2xl border border-line bg-surface p-4">
            <p id="trial-progress" className="text-base font-bold text-ink" aria-live="polite">
              {triedCount} of {routes.length} routes tried
            </p>
            <div
              role="progressbar"
              aria-labelledby="trial-progress"
              aria-valuemin={0}
              aria-valuemax={routes.length}
              aria-valuenow={triedCount}
              className="mt-2 h-2 overflow-hidden rounded-full bg-line"
            >
              <div
                className="h-full rounded-full bg-forest transition-all"
                style={{ width: `${routes.length ? (triedCount / routes.length) * 100 : 0}%` }}
              />
            </div>
            {allTried && best && (
              <p className="mt-3 text-base text-ink">
                All done. <span className="font-bold">{best.title.split(': ')[1]}</span> got you in
                on time most reliably. Make it your default from Control whenever you like.
              </p>
            )}
          </section>
        )}

        <ol data-annotate="fresh-routes" className="flex flex-col gap-3">
          {routes.map((route) => {
            const tried = trial.tried.includes(route.id)
            return (
              <li
                key={route.id}
                className={`rounded-2xl bg-surface p-4 ${tried ? 'border-2 border-forest' : 'border border-line'}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <ModeBadge mode={route.id} />
                  {tried && (
                    <StatusBadge
                      tone={route.reliability.onTime === route.reliability.days ? 'ok' : 'warn'}
                      label={`On time ${route.reliability.onTime} of ${route.reliability.days} days`}
                    />
                  )}
                </div>
                <h2 className="mt-2 text-lg font-bold text-ink">{route.title}</h2>
                <p className="text-base text-ink-muted">{route.detail}</p>
                {active && (
                  <button
                    type="button"
                    onClick={() => toggleTrialRoute(route.id)}
                    aria-pressed={tried}
                    className={`mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-base font-semibold ${
                      tried
                        ? 'bg-mint text-forest'
                        : 'border border-forest bg-surface text-forest hover:bg-mint'
                    }`}
                  >
                    {tried && <Check className="size-5" aria-hidden="true" />}
                    {tried ? 'Tried' : 'Mark as tried'}
                  </button>
                )}
              </li>
            )
          })}
        </ol>

        {!active && (
          <div data-annotate="fresh-actions" className="flex flex-col gap-2">
            {trial.status === 'later' && (
              <p role="status" className="rounded-xl bg-mint p-3 text-base font-semibold text-forest">
                No problem. We’ll offer this again next Monday.
              </p>
            )}
            <button
              type="button"
              onClick={() => setTrialStatus('active')}
              className="min-h-12 rounded-2xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover"
            >
              Try it
            </button>
            {trial.status !== 'later' && (
              <button
                type="button"
                onClick={() => setTrialStatus('later')}
                className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
              >
                Maybe later
              </button>
            )}
          </div>
        )}
      </main>

      <TabBar />
    </div>
  )
}
