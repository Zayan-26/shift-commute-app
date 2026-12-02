export const SCREEN_IDS = [
  'lock-screen',
  'plan-b',
  'rain-alert',
  'onboarding',
  'control',
  'home',
  'fresh-start',
  'recap',
  'live-journey',
  'arrived',
] as const

export type ScreenId = (typeof SCREEN_IDS)[number]

export interface ScreenMeta {
  id: ScreenId
  title: string
  purpose: string
  /** Screens on a dark surface render light status-bar content. */
  dark?: boolean
}

export const SCREENS: Record<ScreenId, ScreenMeta> = {
  'lock-screen': {
    id: 'lock-screen',
    title: 'Lock screen',
    purpose: 'Shift reaches the student first, through a notification.',
    dark: true,
  },
  'plan-b': {
    id: 'plan-b',
    title: 'Plan B',
    purpose: 'On-time alternatives when the planned journey fails.',
  },
  'rain-alert': {
    id: 'rain-alert',
    title: 'Rain alert',
    purpose: 'Weather-aware timing that keeps the usual walk dry.',
  },
  home: {
    id: 'home',
    title: 'Today',
    purpose: 'Next lecture, leave-by time and live status of every way in.',
  },
  'live-journey': {
    id: 'live-journey',
    title: 'On your journey',
    purpose: 'Step-by-step guidance once the student has set off.',
  },
  arrived: {
    id: 'arrived',
    title: 'Arrived',
    purpose: 'Confirms arrival at Arts Building, LR3.',
  },
  onboarding: {
    id: 'onboarding',
    title: 'Set up',
    purpose: 'Timetable, home, permissions and nudge budget in about a minute.',
  },
  'fresh-start': {
    id: 'fresh-start',
    title: 'Fresh Start',
    purpose: 'A two-week trial of new routes after a move.',
  },
  recap: {
    id: 'recap',
    title: 'Recap',
    purpose: 'A light weekly summary of how journeys went.',
  },
  control: {
    id: 'control',
    title: 'Control',
    purpose: 'Nudge budget, quiet hours, allowed ways and privacy.',
  },
}
