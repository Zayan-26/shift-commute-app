import {
  Bell,
  BusFront,
  CloudOff,
  CloudRain,
  Hourglass,
  House,
  MapPinOff,
  Minus,
  Plus,
  RotateCcw,
  TrainFront,
  UserPlus,
  WifiOff,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useShift } from '../../context/useShift'
import {
  SCENARIOS,
  SCENARIO_GROUP_LABELS,
  SCENARIO_IDS,
  type ScenarioGroup,
  type ScenarioId,
} from '../../data/scenarios'
import { SCREENS, SCREEN_IDS } from '../../data/screens'
import { NUDGE_BUDGET_MAX } from '../../context/shiftState'
import { FEEDBACK_REASON_LABELS } from '../../context/shiftState'
import { ALERT_ACTIONS } from '../../data/alertActions'
import { ModeToggleList } from '../ModeToggleList'
import { UsabilityTestPanel } from '../UsabilityTestPanel'
import { SensorPills } from './SensorPills'

const SCENARIO_ICONS: Record<ScenarioId, LucideIcon> = {
  'bus-delay': BusFront,
  'normal-leave': Bell,
  'train-cancelled': TrainFront,
  'rain-warning': CloudRain,
  'first-run': UserPlus,
  'new-home': House,
  'edge-offline': WifiOff,
  'edge-data-unavailable': CloudOff,
  'edge-all-late': Hourglass,
  'edge-location-off': MapPinOff,
}

const GROUP_ORDER: ScenarioGroup[] = ['alert', 'edge', 'setup']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="text-sm font-bold tracking-wide text-ink-muted uppercase">{title}</h3>
      {children}
    </section>
  )
}

/** `onAction` lets a drawer close itself after a trigger, so the change is visible. */
export function TriggerConsole({ onAction }: { onAction?: () => void }) {
  const {
    activeScenario,
    triggerScenario,
    currentScreen,
    navigate,
    preferences,
    updatePreferences,
    resetAppState,
    ui,
    feedbackLog,
  } = useShift()

  const answered = feedbackLog.filter((f) => f.helpful !== null)

  const fire = (id: ScenarioId) => {
    triggerScenario(id)
    onAction?.()
  }

  return (
    <div className="flex flex-col gap-6">
      {ui.testMode && (
        <Section title="Usability test">
          <UsabilityTestPanel onAction={onAction} />
        </Section>
      )}

      <Section title="Live sensors">
        <SensorPills />
      </Section>

      {GROUP_ORDER.map((group) => (
        <Section key={group} title={SCENARIO_GROUP_LABELS[group]}>
          <div className="grid grid-cols-1 gap-2">
            {SCENARIO_IDS.filter((id) => SCENARIOS[id].group === group).map((id) => {
              const s = SCENARIOS[id]
              const Icon = SCENARIO_ICONS[id]
              const active = id === activeScenario
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => fire(id)}
                  aria-pressed={active}
                  className={`flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-forest bg-mint'
                      : 'border-line bg-surface hover:border-forest/40 hover:bg-canvas'
                  }`}
                >
                  <Icon className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-base font-semibold text-ink">{s.label}</span>
                      {active && (
                        <span className="rounded-full bg-forest px-2 py-0.5 text-sm font-semibold text-white">
                          Active
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-ink-muted">{s.hint}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </Section>
      ))}

      <Section title="Nudge budget">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
          <button
            type="button"
            onClick={() => updatePreferences({ nudgeBudget: preferences.nudgeBudget - 1 })}
            disabled={preferences.nudgeBudget <= 0}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-2.5 text-sm font-semibold text-forest hover:bg-mint disabled:opacity-40"
            aria-label="Fewer alerts per day"
          >
            <Minus className="size-4" aria-hidden="true" />
            Fewer
          </button>
          <div className="flex-1 text-center">
            <p className="text-base font-bold text-ink" aria-live="polite">
              {preferences.nudgeBudget} {preferences.nudgeBudget === 1 ? 'alert' : 'alerts'} a day
            </p>
            <p className="text-sm text-ink-muted">
              {preferences.nudgesSentToday} of {preferences.nudgeBudget} sent today
            </p>
          </div>
          <button
            type="button"
            onClick={() => updatePreferences({ nudgeBudget: preferences.nudgeBudget + 1 })}
            disabled={preferences.nudgeBudget >= NUDGE_BUDGET_MAX}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-2.5 text-sm font-semibold text-forest hover:bg-mint disabled:opacity-40"
            aria-label="More alerts per day"
          >
            <Plus className="size-4" aria-hidden="true" />
            More
          </button>
        </div>
      </Section>

      <Section title="Ways allowed">
        <ModeToggleList />
      </Section>

      <Section title="Alert feedback">
        {answered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-surface p-3 text-sm text-ink-muted">
            No answers yet. Feedback appears after a participant acts on an alert.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5" aria-label="Feedback this session">
            {answered.map((f) => (
              <li
                key={f.id}
                className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm"
              >
                <span className="font-semibold text-ink tabular-nums">{f.time}</span>
                <span className="min-w-0 flex-1 truncate text-ink-muted">
                  {SCENARIOS[f.scenario].label} · {ALERT_ACTIONS[f.action].label}
                </span>
                <span className={`font-bold ${f.helpful ? 'text-forest' : 'text-amber-text'}`}>
                  {f.helpful ? 'Helpful' : 'Not helpful'}
                  {f.reason ? ` · ${FEEDBACK_REASON_LABELS[f.reason]}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Jump to screen">
        <div className="grid grid-cols-2 gap-2">
          {SCREEN_IDS.map((id) => {
            const active = id === currentScreen
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  navigate(id)
                  onAction?.()
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-left text-sm font-semibold ${
                  active
                    ? 'border-forest bg-forest text-white'
                    : 'border-line bg-surface text-ink hover:bg-canvas'
                }`}
              >
                {SCREENS[id].title}
              </button>
            )
          })}
        </div>
      </Section>

      <button
        type="button"
        onClick={() => {
          resetAppState()
          onAction?.()
        }}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
      >
        <RotateCcw className="size-5" aria-hidden="true" />
        Reset app state
      </button>
    </div>
  )
}
