import { CircleCheck, MapPinOff, RefreshCw, TriangleExclamationPoint, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useShift } from '../context/useShift'
import { MODES, type TravelMode } from '../data/modes'
import { OptionCard, type OptionCardProps } from './ui/OptionCard'

export type EdgeKind = 'offline' | 'data-unavailable' | 'all-late' | 'location-off'

type Option = Omit<OptionCardProps, 'children' | 'highlighted' | 'rank'>

/** Simulated re-check: a short wait, then an honest result. */
function useRecheck() {
  const [state, setState] = useState<'idle' | 'checking' | 'done'>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = () => {
    setState('checking')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('done'), 1200)
  }
  return { state, run }
}

function RecheckButton({ label, doneText }: { label: string; doneText: string }) {
  const { state, run } = useRecheck()
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={run}
        disabled={state === 'checking'}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-forest bg-surface px-4 text-base font-semibold text-forest hover:bg-mint disabled:opacity-60"
      >
        <RefreshCw
          className={`size-5 ${state === 'checking' ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        {state === 'checking' ? 'Checking…' : label}
      </button>
      <p aria-live="polite" className="text-center text-base text-ink-muted">
        {state === 'done' ? doneText : ''}
      </p>
    </div>
  )
}

function OptionList({ options, label }: { options: Option[]; label: string }) {
  const { preferences } = useShift()
  const allowed = options.filter((o) => preferences.allowedModes[o.mode])
  return (
    <ol className="flex flex-col gap-3" aria-label={label}>
      {allowed.map((o, i) => (
        <li key={o.mode}>
          <OptionCard {...o} rank={i + 1} highlighted={i === 0} />
        </li>
      ))}
    </ol>
  )
}

const ALL_LATE: (Option & { eta: string; lateBy: number })[] = [
  {
    mode: 'lime',
    title: 'Lime e-bike: 09:08',
    detail: 'Bay 2 min away · £2.10',
    minutes: 14,
    status: { tone: 'warn', label: '8 min late' },
    eta: '09:08',
    lateBy: 8,
  },
  {
    mode: 'bus',
    title: 'Bus 63: 09:12',
    detail: 'TfWM live · Bristol Road · £2.00',
    minutes: 18,
    status: { tone: 'warn', label: '12 min late' },
    eta: '09:12',
    lateBy: 12,
  },
  {
    mode: 'train',
    title: 'Next train: 09:18',
    detail: '1 stop from Selly Oak · £3.10',
    minutes: 24,
    status: { tone: 'warn', label: '18 min late' },
    eta: '09:18',
    lateBy: 18,
  },
]

/** Screen 9: calm, honest fallbacks when data, signal or time runs out. */
export function EdgeStateView({ kind }: { kind: EdgeKind }) {
  const { preferences, respondToAlert, activeJourney } = useShift()
  const [delayNoted, setDelayNoted] = useState(false)
  const postcode = preferences.homeAddress.split(',')[0]?.trim() || 'your'

  if (kind === 'location-off') {
    return (
      <div className="flex flex-col gap-2">
        <p
          role="status"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold text-ink"
        >
          <MapPinOff className="size-4 text-forest" aria-hidden="true" />
          Location off · using {postcode} postcode
        </p>
        <p className="px-1 text-base text-ink-muted">
          Core alerts still work, privately, from your postcode and timetable.
        </p>
      </div>
    )
  }

  if (kind === 'offline') {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-base font-semibold text-ink"
        >
          <WifiOff className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
          Offline · using saved timetable and {postcode} postcode
        </p>
        <div className="px-1">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
            Leave by 08:31 to walk in
          </h1>
          <p className="mt-1 text-base text-ink-muted">
            Your walk doesn’t need a connection. Arts Building, LR3 · 09:00.
          </p>
        </div>
        <OptionCard
          mode="walk"
          title="Walk via Bournbrook"
          detail="Leave 08:31 · arrive 08:55"
          minutes={MODES.walk.minutes}
          status={{ tone: 'neutral', label: 'From saved timetable' }}
          highlighted
        />
        <RecheckButton
          label="Retry connection"
          doneText="Still offline. Shift will update as soon as you’re back online."
        />
      </div>
    )
  }

  if (kind === 'data-unavailable') {
    const fallbacks: Option[] = [
      {
        mode: 'walk',
        title: 'Walk via Bournbrook',
        detail: 'Arrive 08:55 · no live data needed',
        minutes: MODES.walk.minutes,
        status: { tone: 'ok', label: 'On time · free' },
      },
      {
        mode: 'bus',
        title: 'TfWM Bus 63',
        detail: `Bristol Road · ${MODES.bus.cost} · live times working`,
        minutes: MODES.bus.minutes,
        status: { tone: 'ok', label: 'On time' },
      },
      {
        mode: 'lime',
        title: 'Lime e-bike',
        detail: `Bay 2 min away · ${MODES.lime.cost}`,
        minutes: MODES.lime.minutes,
        status: { tone: 'ok', label: '2 bikes at Bournbrook' },
      },
    ]
    return (
      <div className="flex flex-col gap-4">
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-border bg-amber-fill p-4 text-amber-text"
        >
          <TriangleExclamationPoint className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-base font-bold">National Rail live times unavailable right now</p>
            <p className="text-base">Train times may be out of date. These ways in don’t rely on them:</p>
          </div>
        </div>
        <OptionList options={fallbacks} label="Ways in without live train times" />
        <RecheckButton
          label="Check again"
          doneText="Still unavailable. We’ll keep checking in the background."
        />
      </div>
    )
  }

  // Every option is late.
  const allowed = ALL_LATE.filter((o) => preferences.allowedModes[o.mode as TravelMode])
  const fastest = allowed[0]
  const lateBy = fastest?.lateBy ?? 8
  return (
    <div className="flex flex-col gap-4">
      <div className="px-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-border bg-amber-fill px-3 py-1 text-sm font-bold text-amber-text">
          <TriangleExclamationPoint className="size-4" aria-hidden="true" />
          Running late
        </span>
        <h1 className="mt-2 text-[26px] leading-tight font-bold tracking-tight text-ink">
          Every option is late: you’ll arrive about {lateBy} min late
        </h1>
        <p className="mt-1 text-base text-ink-muted">
          For your 09:00 lecture in LR3. The least-late ways in, fastest first:
        </p>
      </div>
      <OptionList options={ALL_LATE} label="Least-late ways in" />
      {fastest && !activeJourney && (
        <button
          type="button"
          onClick={() =>
            respondToAlert('start-fastest', { mode: fastest.mode, eta: fastest.eta })
          }
          className="min-h-12 rounded-2xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover"
        >
          Start fastest option
        </button>
      )}
      {delayNoted ? (
        <p role="status" className="flex items-start gap-2 rounded-2xl bg-mint p-4 text-base font-semibold text-forest">
          <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          Noted: you’re running about {lateBy} min late. No more alerts this morning.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setDelayNoted(true)}
          className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
        >
          Note delay
        </button>
      )}
    </div>
  )
}
