import { createContext } from 'react'
import type { AlertActionId } from '../data/alertActions'
import type { TravelMode } from '../data/modes'
import type { ScenarioId } from '../data/scenarios'
import type { ScreenId } from '../data/screens'

export type { TravelMode }

export type ViewMode = 'desktop-console' | 'mobile-fullscreen'

export type FeedStatus = 'live' | 'offline' | 'unavailable'

export interface Preferences {
  /** Maximum proactive alerts per day, 0–3. */
  nudgeBudget: number
  nudgesSentToday: number
  quietDuringLectures: boolean
  /** No alerts 22:00–07:00. */
  nightQuietHours: boolean
  onlyWhenChanged: boolean
  allowedModes: Record<TravelMode, boolean>
  /** Phone GPS and activity. Off means postcode-only mode (NFR5). */
  locationEnabled: boolean
  notificationsEnabled: boolean
  /** TfWM live buses and National Rail. */
  liveTransportEnabled: boolean
  /** Met Office weather and Lime e-bikes. */
  weatherLimeEnabled: boolean
  homeAddress: string
  timetableImported: boolean
  lectureCount: number
  usualMode: TravelMode
  /** Personal goal: fewer than this many taxis a month. */
  monthlyTaxiGoal: number
}

export type TrialRouteId = 'walk' | 'lime' | 'train'

export interface TrialState {
  status: 'not-started' | 'active' | 'later'
  tried: TrialRouteId[]
}

export interface UiState {
  viewMode: ViewMode
  annotationMode: boolean
  testMode: boolean
  deckExport: boolean
}

export interface ActiveJourney {
  mode: TravelMode
  eta: string
  startedAt: string
}

/** The student's latest response to the active alert. */
export interface AlertResponse {
  scenario: ScenarioId
  action: AlertActionId
  time: string
}

export const FEEDBACK_REASONS = ['too-early', 'already-knew', 'wrong-mode'] as const
export type FeedbackReason = (typeof FEEDBACK_REASONS)[number]

export const FEEDBACK_REASON_LABELS: Record<FeedbackReason, string> = {
  'too-early': 'Too early',
  'already-knew': 'Already knew',
  'wrong-mode': 'Wrong mode',
}

export interface FeedbackEntry {
  id: string
  scenario: ScenarioId
  action: AlertActionId
  time: string
  helpful: boolean | null
  reason: FeedbackReason | null
}

export interface PersistedState {
  currentScreen: ScreenId
  activeScenario: ScenarioId
  preferences: Preferences
  ui: UiState
  activeJourney: ActiveJourney | null
  alertResponse: AlertResponse | null
  feedbackLog: FeedbackEntry[]
  /** Feedback entry the "Was this alert helpful?" card is asking about. */
  pendingFeedbackId: string | null
  /** Fresh Start two-week route trial. */
  trial: TrialState
}

export interface ShiftContextValue extends PersistedState {
  navigate: (screen: ScreenId) => void
  goBack: () => void
  canGoBack: boolean
  /** Changes whenever a scenario is fired or the app is reset; used to remount screens. */
  scenarioRun: number

  clock: { time: string; date: string }
  feed: { status: FeedStatus; minutesAgo: number; label: string }

  updatePreferences: (patch: Partial<Preferences>) => void
  setAllowedMode: (mode: TravelMode, allowed: boolean) => void

  triggerScenario: (id: ScenarioId) => void

  /** Applies a one-tap alert action: starts journeys, confirms, navigates and asks for feedback. */
  respondToAlert: (action: AlertActionId, journey?: { mode: TravelMode; eta: string }) => void
  endJourney: () => void

  pendingFeedback: FeedbackEntry | null
  submitFeedback: (helpful: boolean) => void
  setFeedbackReason: (reason: FeedbackReason) => void
  dismissFeedback: () => void

  setTrialStatus: (status: TrialState['status']) => void
  toggleTrialRoute: (route: TrialRouteId) => void

  /** Wipes everything stored on the phone and returns to first-run set-up. */
  deleteAllData: () => void

  setViewMode: (mode: ViewMode) => void
  toggleAnnotationMode: () => void
  toggleTestMode: () => void
  setDeckExport: (on: boolean) => void

  resetAppState: () => void
}

export const STORAGE_KEY = 'shift.app-state.v2'

export const SIMULATED_TIME = '08:20'
export const SIMULATED_DATE = 'Monday 23 November'
export const FEED_MINUTES_AGO = 1
export const LAST_SYNC_TIME = '08:12'

export const NUDGE_BUDGET_MAX = 3

export const DEFAULT_PREFERENCES: Preferences = {
  nudgeBudget: 2,
  nudgesSentToday: 1,
  quietDuringLectures: true,
  nightQuietHours: true,
  onlyWhenChanged: true,
  allowedModes: { walk: true, train: true, bus: true, lime: true, car: false },
  locationEnabled: true,
  notificationsEnabled: true,
  liveTransportEnabled: true,
  weatherLimeEnabled: true,
  homeAddress: 'Selly Oak, B29',
  timetableImported: true,
  lectureCount: 14,
  usualMode: 'walk',
  monthlyTaxiGoal: 2,
}

/** A brand-new install before onboarding has been completed. */
export const FIRST_RUN_PREFERENCES: Preferences = {
  ...DEFAULT_PREFERENCES,
  nudgesSentToday: 0,
  locationEnabled: false,
  notificationsEnabled: false,
  liveTransportEnabled: false,
  weatherLimeEnabled: false,
  homeAddress: '',
  timetableImported: false,
  lectureCount: 0,
}

export const DEFAULT_UI: UiState = {
  viewMode: 'desktop-console',
  annotationMode: false,
  testMode: false,
  deckExport: false,
}

export const DEFAULT_STATE: PersistedState = {
  currentScreen: 'lock-screen',
  activeScenario: 'bus-delay',
  preferences: DEFAULT_PREFERENCES,
  ui: DEFAULT_UI,
  activeJourney: null,
  alertResponse: null,
  feedbackLog: [],
  pendingFeedbackId: null,
  trial: { status: 'not-started', tried: [] },
}

export const ShiftContext = createContext<ShiftContextValue | null>(null)
