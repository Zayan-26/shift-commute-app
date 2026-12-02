import { ChevronRight, CloudRain, CloudSun, Table2 } from 'lucide-react'
import { useState } from 'react'
import { AlertFeedbackBanner } from '../components/AlertFeedbackBanner'
import { EdgeStateView, type EdgeKind } from '../components/EdgeStateView'
import { JourneyBanner } from '../components/JourneyBanner'
import { WhyThisAlert } from '../components/WhyThisAlert'
import { OptionCard, type OptionCardProps } from '../components/ui/OptionCard'
import { ModeIcon } from '../components/ui/ModeBadge'
import { Sheet } from '../components/ui/Sheet'
import { TabBar } from '../components/ui/TabBar'
import type { FeedStatus, Preferences } from '../context/shiftState'
import { useShift } from '../context/useShift'
import { ALERT_ACTIONS } from '../data/alertActions'
import { MODES, formatCo2, type TravelMode } from '../data/modes'
import { DEFAULT_HOME_HEADLINE, SCENARIOS, type ScenarioId } from '../data/scenarios'

type StatusCard = Omit<OptionCardProps, 'children' | 'highlighted' | 'rank'>

/** Live status of each way in, ranked by time and convenience for the current scenario. */
function statusCards(scenario: ScenarioId, prefs: Preferences, feed: FeedStatus): StatusCard[] {
  const live = feed === 'live'
  const rainy = scenario === 'rain-warning' || scenario === 'train-cancelled'
  const allLate = scenario === 'edge-all-late'

  const cards: StatusCard[] = [
    {
      mode: 'walk',
      title: 'Walk via Bournbrook',
      detail: allLate ? 'Arrive 09:16' : rainy ? 'Arrive 08:55 · light rain from 08:50' : 'Arrive 08:55 · dry',
      minutes: MODES.walk.minutes,
      status: allLate
        ? { tone: 'warn', label: '16 min late' }
        : rainy
          ? { tone: 'warn', label: 'Light rain' }
          : { tone: 'ok', label: 'Best now · free' },
    },
    {
      mode: 'train',
      title: scenario === 'train-cancelled' ? '09:01 train from Selly Oak' : '08:41 train from Selly Oak',
      detail: `1 stop · ${MODES.train.cost}`,
      minutes: MODES.train.minutes,
      status: !live
        ? { tone: 'neutral', label: 'Timetable only' }
        : scenario === 'train-cancelled'
          ? { tone: 'warn', label: '08:41 cancelled' }
          : allLate
            ? { tone: 'warn', label: '10 min late' }
            : { tone: 'ok', label: 'On time' },
    },
    {
      mode: 'lime',
      title: 'Lime e-bike',
      detail: `Bay 2 min away · ${MODES.lime.cost}`,
      minutes: MODES.lime.minutes,
      status: !live
        ? { tone: 'neutral', label: 'Availability unknown' }
        : allLate
          ? { tone: 'warn', label: '6 min late' }
          : { tone: 'ok', label: '2 bikes at Bournbrook' },
    },
  ]

  if (scenario === 'bus-delay') {
    cards.push({
      mode: 'bus',
      title: 'Bus 63, Bristol Road',
      detail: `${MODES.bus.cost}`,
      minutes: MODES.bus.minutes + 8,
      status: { tone: 'warn', label: '8 min late' },
    })
  }

  return cards.filter((c) => prefs.allowedModes[c.mode])
}

/** Edge states that replace the usual Today content. */
const EDGE_VIEWS: Partial<Record<ScenarioId, EdgeKind>> = {
  'edge-offline': 'offline',
  'edge-data-unavailable': 'data-unavailable',
  'edge-all-late': 'all-late',
}

const COMPARE_ROWS: TravelMode[] = ['walk', 'train', 'lime', 'car']

function CompareTable() {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left text-base">
          <caption className="sr-only">
            Ways to Arts Building, LR3 compared by time, cost, reliability and CO₂
          </caption>
          <thead className="bg-canvas text-sm text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-bold">Way</th>
              <th scope="col" className="px-2 py-2 font-bold">Time</th>
              <th scope="col" className="px-2 py-2 font-bold">Cost</th>
              <th scope="col" className="px-2 py-2 font-bold">
                On time<span aria-hidden="true">*</span>
              </th>
              <th scope="col" className="px-3 py-2 text-right font-bold">CO₂</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {COMPARE_ROWS.map((mode) => {
              const m = MODES[mode]
              return (
                <tr key={mode}>
                  <th scope="row" className="px-3 py-3 font-semibold text-ink">
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <ModeIcon mode={mode} className="size-4 text-forest" />
                      {mode === 'lime' ? 'Lime' : MODES[mode].label}
                    </span>
                  </th>
                  <td className="px-2 py-3 whitespace-nowrap tabular-nums">{m.minutes} min</td>
                  <td className="px-2 py-3 whitespace-nowrap tabular-nums">{m.cost}</td>
                  <td className="px-2 py-3 tabular-nums">{m.onTimePct}%</td>
                  <td className="px-3 py-3 text-right text-base whitespace-nowrap text-ink-muted tabular-nums">
                    {formatCo2(m.co2Kg).replace(' CO₂', '')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-base text-ink-muted">
        * On time: how often this way arrived before your lecture at this time of day, over the last
        4 weeks.
      </p>
    </div>
  )
}

/** Screen 6: Home / Today. */
export function HomeScreen() {
  const { activeScenario, preferences, feed, navigate, alertResponse, respondToAlert } = useShift()
  const [compareOpen, setCompareOpen] = useState(false)

  const scenario = SCENARIOS[activeScenario]
  const rainy = activeScenario === 'rain-warning' || activeScenario === 'train-cancelled'
  const travelStatus =
    feed.status === 'live' ? 'Live travel active' : feed.status === 'offline' ? 'Offline' : 'National Rail paused'
  const from = preferences.homeAddress.split(',')[0]?.trim() || 'home'
  const cards = statusCards(activeScenario, preferences, feed.status)
  const edge = EDGE_VIEWS[activeScenario]

  // The alert card offers its follow-up only until the student has responded.
  const followUp =
    !alertResponse && scenario.notification?.actions.find((a) => ALERT_ACTIONS[a].to && ALERT_ACTIONS[a].to !== 'home')

  return (
    <div className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)]">
      <div className="px-4 pt-3">
        <p
          data-annotate="today-strip"
          className={`flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 text-base font-semibold ${
            feed.status === 'live'
              ? 'bg-mint text-forest'
              : 'border border-amber-border bg-amber-fill text-amber-text'
          }`}
        >
          {rainy ? (
            <CloudRain className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <CloudSun className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {rainy ? '80% chance of rain at 08:50' : 'Dry until 10:00'} · 11°C · {travelStatus}
          </span>
        </p>
      </div>

      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-6">
        <JourneyBanner />
        <AlertFeedbackBanner />

        {!preferences.locationEnabled && <EdgeStateView kind="location-off" />}

        {edge ? (
          <EdgeStateView kind={edge} />
        ) : (
          <>
          <div data-annotate="today-headline" className="px-1">
            <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
              {scenario.homeHeadline ?? DEFAULT_HOME_HEADLINE}
            </h1>
            <p className="mt-1 text-base text-ink-muted">Arts Building, LR3 · from {from}</p>
          </div>

          {scenario.notification && scenario.why && (
            <section
              aria-label="Latest alert"
              className="rounded-2xl border border-line bg-surface p-4"
            >
              <p className="text-sm font-bold tracking-wide text-ink-muted uppercase">Latest alert</p>
              <p className="mt-1 text-base font-bold text-ink">{scenario.notification.reason}</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
                <WhyThisAlert />
                {followUp && (
                  <button
                    type="button"
                    onClick={() => respondToAlert(followUp)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-base font-semibold text-forest hover:bg-mint"
                  >
                    {ALERT_ACTIONS[followUp].label}
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>
          )}

          <section data-annotate="today-ways" aria-labelledby="ways-in" className="flex flex-col gap-3">
            <h2 id="ways-in" className="px-1 text-lg font-bold text-ink">
              Ways in right now
            </h2>
            <ul className="flex flex-col gap-3">
              {cards.map((card) => (
                <li key={card.mode}>
                  <OptionCard {...card} />
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-forest bg-surface px-4 text-base font-semibold text-forest hover:bg-mint"
            >
              <Table2 className="size-5" aria-hidden="true" />
              Compare all options
            </button>
            <button
              type="button"
              onClick={() => navigate('control')}
              className="min-h-11 self-center rounded-xl px-3 text-base font-semibold text-ink-muted hover:text-ink"
            >
              Choose which ways Shift suggests
            </button>
          </section>
          </>
        )}
      </main>

      <TabBar />

      <Sheet open={compareOpen} onClose={() => setCompareOpen(false)} title="Compare all options">
        <CompareTable />
      </Sheet>
    </div>
  )
}
