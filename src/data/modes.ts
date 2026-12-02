export type TravelMode = 'walk' | 'train' | 'bus' | 'lime' | 'car'

export interface ModeInfo {
  mode: TravelMode
  /** Short text badge, so mode is never shown by colour or icon alone. */
  badge: 'WALK' | 'RAIL' | 'BUS' | 'LIME' | 'TAXI'
  /** Short name used in settings and pickers. */
  label: string
  name: string
  minutes: number
  cost: string
  co2Kg: number
  /** Share of journeys at this time arriving before the lecture, last 4 weeks (simulated). */
  onTimePct: number
}

/** UoB commute data from docs/DESIGN_SPEC.md (Selly Oak → Arts Building, LR3). */
export const MODES: Record<TravelMode, ModeInfo> = {
  walk: {
    mode: 'walk',
    badge: 'WALK',
    label: 'Walk',
    name: 'Walk via Bournbrook',
    minutes: 24,
    cost: 'Free',
    co2Kg: 0,
    onTimePct: 98,
  },
  train: {
    mode: 'train',
    badge: 'RAIL',
    label: 'Train',
    name: 'Train, Selly Oak to University',
    minutes: 17,
    cost: '£3.10',
    co2Kg: 0.07,
    onTimePct: 91,
  },
  lime: {
    mode: 'lime',
    badge: 'LIME',
    label: 'Lime e-bike',
    name: 'Lime e-bike',
    minutes: 12,
    cost: '£2.10',
    co2Kg: 0.03,
    onTimePct: 95,
  },
  bus: {
    mode: 'bus',
    badge: 'BUS',
    label: 'Bus',
    name: 'Bus 63, Bristol Road',
    minutes: 21,
    cost: '£2.00',
    co2Kg: 0.09,
    onTimePct: 72,
  },
  car: {
    mode: 'car',
    badge: 'TAXI',
    label: 'Taxi',
    name: 'Taxi',
    minutes: 11,
    cost: '£7.80',
    co2Kg: 0.5,
    onTimePct: 88,
  },
}

export function formatCo2(kg: number): string {
  return `${kg === 0 ? '0' : kg.toFixed(2).replace(/0$/, '')} kg CO₂`
}
