import type { AlertActionId } from './alertActions'
import type { ScreenId } from './screens'

export const SCENARIO_IDS = [
  'bus-delay',
  'normal-leave',
  'train-cancelled',
  'rain-warning',
  'first-run',
  'new-home',
  'edge-offline',
  'edge-data-unavailable',
  'edge-all-late',
  'edge-location-off',
] as const

export type ScenarioId = (typeof SCENARIO_IDS)[number]

export type ScenarioGroup = 'alert' | 'edge' | 'setup'

export type ScenarioTone = 'neutral' | 'warning'

export interface WhyInput {
  label: string
  detail: string
}

export interface ScenarioMeta {
  id: ScenarioId
  group: ScenarioGroup
  /** Console button label. */
  label: string
  /** One-line description for the facilitator. */
  hint: string
  /** Screen the app jumps to when the scenario is fired. */
  entryScreen: ScreenId
  tone: ScenarioTone
  /** Lock-screen notification copy: the reason always comes first. No maps, ever. */
  notification?: {
    reason: string
    /** `onTimePlanB` is the number of on-time alternatives the student allows. */
    suggestion: string | ((ctx: { onTimePlanB: number }) => string)
    actions: AlertActionId[]
  }
  /** The proactive rule that fired, in plain language. */
  rule?: string
  /** Inputs behind the alert, shown by "Why did I get this?". */
  why?: WhyInput[]
  /** Home screen headline while this scenario is active. */
  homeHeadline?: string
  /** Overrides the simulated clock while this scenario is active. */
  clockTime?: string
}

const LECTURE: WhyInput = {
  label: 'UoB timetable',
  detail: '09:00 lecture in Arts Building, LR3.',
}

export const DEFAULT_HOME_HEADLINE = 'Leave by 08:31 for your 09:00 lecture'

export const SCENARIOS: Record<ScenarioId, ScenarioMeta> = {
  'bus-delay': {
    id: 'bus-delay',
    group: 'alert',
    label: 'Bus 63 delayed',
    hint: 'Bus 63 is 8 min late; walk or Lime still gets you in on time.',
    entryScreen: 'lock-screen',
    tone: 'warning',
    notification: {
      reason: 'Bus 63 is 8 min late — Leave by 08:25 for your 09:00',
      suggestion: 'Walk via Bournbrook (24 min, dry) or Lime e-bike (12 min, bay 2 min away).',
      actions: ['start-route', 'snooze', 'not-today'],
    },
    rule: 'Rule triggered: Bus 63 late AND lecture in under 45 min → suggest walking or the nearest Lime e-bike.',
    why: [
      LECTURE,
      {
        label: 'TfWM live buses',
        detail: 'Bus 63 on Bristol Road is running 8 min late, updated 1 min ago.',
      },
      { label: 'Met Office weather', detail: 'Dry until 10:00, 11°C.' },
      {
        label: 'Lime e-bikes',
        detail: '2 e-bikes at Bournbrook Bay, a 2 min walk from home.',
      },
    ],
    homeHeadline: 'Leave by 08:25 for your 09:00 lecture',
  },
  'normal-leave': {
    id: 'normal-leave',
    group: 'alert',
    label: 'Leave now',
    hint: 'Nothing has changed; a gentle leave-by reminder.',
    entryScreen: 'lock-screen',
    tone: 'neutral',
    notification: {
      reason: 'Leave by 08:31 for your 09:00',
      suggestion: 'Walk: dry until 10:00, arrive 08:55. Or the 08:41 train from Selly Oak, 1 stop.',
      actions: ['walk', 'train', 'already-left'],
    },
    rule: 'Rule triggered: Lecture at 09:00 AND your usual walk takes 24 min → one leave-by reminder.',
    why: [
      LECTURE,
      {
        label: 'Your usual journey',
        detail: 'Walk via Bournbrook takes 24 min, so leaving at 08:31 arrives 08:55.',
      },
      { label: 'Met Office weather', detail: 'Dry until 10:00, 11°C.' },
      { label: 'National Rail', detail: 'The 08:41 from Selly Oak is on time.' },
    ],
  },
  'train-cancelled': {
    id: 'train-cancelled',
    group: 'alert',
    label: 'Train cancelled',
    hint: 'The 08:41 train is cancelled; Plan B offers Lime and walking.',
    entryScreen: 'lock-screen',
    tone: 'warning',
    notification: {
      reason: 'Your 08:41 train is cancelled',
      suggestion: ({ onTimePlanB }) =>
        onTimePlanB > 0
          ? `Next train arrives 09:10 (10 min late). ${onTimePlanB} on-time Plan B ${
              onTimePlanB === 1 ? 'option' : 'options'
            } ready.`
          : 'Next train arrives 09:10 (10 min late).',
      actions: ['view-plan-b', 'already-left'],
    },
    rule: 'Rule triggered: Train cancelled AND lecture in under 30 min → offer the nearest Lime e-bike.',
    why: [
      LECTURE,
      {
        label: 'National Rail',
        detail:
          'The 08:41 Selly Oak to University is cancelled. The 09:01 arrives 09:10. Updated 1 min ago.',
      },
      {
        label: 'Lime e-bikes',
        detail: '2 e-bikes at Bournbrook Bay, a 2 min walk from home.',
      },
      { label: 'Met Office weather', detail: '80% chance of rain at 08:50, 11°C.' },
    ],
    homeHeadline: 'Leave now for your 09:00 lecture',
  },
  'rain-warning': {
    id: 'rain-warning',
    group: 'alert',
    label: 'Rain warning',
    hint: 'Light rain from 08:50; leaving 6 min earlier keeps the walk dry.',
    entryScreen: 'lock-screen',
    tone: 'warning',
    notification: {
      reason: '80% chance of rain at 08:50 · Met Office',
      suggestion: 'Your usual walk ends at 08:55. Leave at 08:25 and you’ll stay dry.',
      actions: ['see-rain-options', 'not-today'],
    },
    rule: 'Rule triggered: 80% chance of rain at 08:50 overlaps your walk window → leave 6 min earlier.',
    why: [
      LECTURE,
      { label: 'Met Office weather', detail: '80% chance of rain at 08:50, 11°C. Updated 1 min ago.' },
      {
        label: 'Your usual journey',
        detail: 'Walk via Bournbrook, 24 min. Leaving at 08:31 ends in the rain at 08:55.',
      },
      { label: 'National Rail', detail: 'The 08:41 from Selly Oak is on time.' },
    ],
    homeHeadline: 'Leave by 08:25 for your 09:00 lecture',
  },
  'first-run': {
    id: 'first-run',
    group: 'setup',
    label: 'First-run set-up',
    hint: 'New install: no home, timetable or permissions yet.',
    entryScreen: 'onboarding',
    tone: 'neutral',
  },
  'new-home': {
    id: 'new-home',
    group: 'setup',
    label: 'New home spotted',
    hint: 'Student has moved; offer a two-week trial of new routes.',
    entryScreen: 'fresh-start',
    tone: 'neutral',
  },
  'edge-offline': {
    id: 'edge-offline',
    group: 'edge',
    label: 'Phone offline',
    hint: 'No connection; show the last known information.',
    entryScreen: 'home',
    tone: 'warning',
  },
  'edge-data-unavailable': {
    id: 'edge-data-unavailable',
    group: 'edge',
    label: 'Live data unavailable',
    hint: 'Online, but live bus, train and Lime availability is down.',
    entryScreen: 'home',
    tone: 'warning',
  },
  'edge-all-late': {
    id: 'edge-all-late',
    group: 'edge',
    label: 'Every option late',
    hint: 'No option arrives before 09:00; rank the least-late ways in.',
    entryScreen: 'home',
    tone: 'warning',
    clockTime: '08:54',
  },
  'edge-location-off': {
    id: 'edge-location-off',
    group: 'edge',
    label: 'Location off',
    hint: 'Location permission withdrawn; fall back to home address.',
    entryScreen: 'home',
    tone: 'warning',
  },
}

export const SCENARIO_GROUP_LABELS: Record<ScenarioGroup, string> = {
  alert: 'Proactive alerts',
  edge: 'Edge states',
  setup: 'Setup',
}
