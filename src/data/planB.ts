import type { Preferences } from '../context/shiftState'
import type { StatusTone } from '../components/ui/StatusBadge'
import type { AlertActionId } from './alertActions'
import { MODES, formatCo2, type TravelMode } from './modes'

export interface PlanBOption {
  mode: TravelMode
  title: string
  detail: string
  minutes: number
  onTime: boolean
  status: { tone: StatusTone; label: string }
  action?: AlertActionId
}

/**
 * Alternatives when the 08:41 train is cancelled, ranked strictly by arrival
 * time. Modes the student has switched off are left out.
 */
export function planBOptions(prefs: Preferences): PlanBOption[] {
  const all: PlanBOption[] = [
    {
      mode: 'lime',
      title: 'Lime e-bike',
      detail: `Bay 2 min away · ${MODES.lime.cost} · ${formatCo2(MODES.lime.co2Kg)}`,
      minutes: MODES.lime.minutes,
      onTime: true,
      status: { tone: 'ok', label: 'On time' },
      action: 'book-lime',
    },
    {
      mode: 'walk',
      title: 'Walk',
      detail: `Leave now · light rain · ${formatCo2(MODES.walk.co2Kg)}`,
      minutes: MODES.walk.minutes,
      onTime: true,
      status: { tone: 'ok', label: 'On time · free' },
      action: 'start-walk',
    },
    {
      mode: 'train',
      title: 'Wait for 09:01 train',
      detail: `Arrives 09:10 · ${MODES.train.cost} · ${formatCo2(MODES.train.co2Kg)}`,
      minutes: 46,
      onTime: false,
      status: { tone: 'warn', label: '10 min late' },
    },
  ]
  return all.filter((o) => prefs.allowedModes[o.mode])
}

export function onTimePlanBCount(prefs: Preferences): number {
  return planBOptions(prefs).filter((o) => o.onTime).length
}
