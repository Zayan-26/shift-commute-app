import type { TravelMode } from './modes'
import type { ScreenId } from './screens'

export const ALERT_ACTION_IDS = [
  'start-route',
  'walk',
  'train',
  'already-left',
  'snooze',
  'not-today',
  'view-plan-b',
  'see-rain-options',
  'book-lime',
  'start-walk',
  'remind',
  'start-fastest',
] as const

export type AlertActionId = (typeof ALERT_ACTION_IDS)[number]

export interface AlertActionMeta {
  label: string
  /** Starts a journey with this mode and arrival time. */
  journey?: { mode: TravelMode; eta: string }
  /** Screen to open after the action. Omitted: stay and confirm in place. */
  to?: ScreenId
  /** Whether acting on the alert asks "Was this alert helpful?". */
  asksFeedback: boolean
}

export const ALERT_ACTIONS: Record<AlertActionId, AlertActionMeta> = {
  'start-route': {
    label: 'Start route',
    journey: { mode: 'walk', eta: '08:55' },
    to: 'home',
    asksFeedback: true,
  },
  walk: {
    label: 'I’ll walk',
    journey: { mode: 'walk', eta: '08:55' },
    to: 'home',
    asksFeedback: true,
  },
  train: {
    label: 'Get train',
    journey: { mode: 'train', eta: '08:52' },
    to: 'home',
    asksFeedback: true,
  },
  'already-left': { label: 'Already left', asksFeedback: true },
  snooze: { label: 'Snooze 5 min', asksFeedback: true },
  'not-today': { label: 'Not today', asksFeedback: true },
  'view-plan-b': { label: 'View Plan B', to: 'plan-b', asksFeedback: false },
  'see-rain-options': { label: 'See options', to: 'rain-alert', asksFeedback: false },
  'book-lime': {
    label: 'Book Lime',
    journey: { mode: 'lime', eta: '08:48' },
    asksFeedback: true,
  },
  'start-walk': {
    label: 'Start walk',
    journey: { mode: 'walk', eta: '08:44' },
    to: 'home',
    asksFeedback: true,
  },
  remind: { label: 'Remind me at 08:25', asksFeedback: true },
  'start-fastest': {
    label: 'Start fastest option',
    journey: { mode: 'lime', eta: '09:08' },
    asksFeedback: false,
  },
}

/** Minutes are added to an "HH:MM" clock string. */
export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h * 60 + m + minutes + 24 * 60) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
