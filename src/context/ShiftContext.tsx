import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ALERT_ACTIONS, ALERT_ACTION_IDS, type AlertActionId } from '../data/alertActions'
import { SCENARIOS, SCENARIO_IDS, type ScenarioId } from '../data/scenarios'
import { SCREEN_IDS, type ScreenId } from '../data/screens'
import {
  DEFAULT_PREFERENCES,
  DEFAULT_STATE,
  DEFAULT_UI,
  FEED_MINUTES_AGO,
  FIRST_RUN_PREFERENCES,
  LAST_SYNC_TIME,
  NUDGE_BUDGET_MAX,
  SIMULATED_DATE,
  SIMULATED_TIME,
  STORAGE_KEY,
  ShiftContext,
  FEEDBACK_REASONS,
  type ActiveJourney,
  type AlertResponse,
  type FeedbackEntry,
  type FeedbackReason,
  type PersistedState,
  type TrialRouteId,
  type TrialState,
  type Preferences,
  type ShiftContextValue,
  type TravelMode,
  type UiState,
  type ViewMode,
} from './shiftState'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function clampBudget(n: number): number {
  return Math.min(NUDGE_BUDGET_MAX, Math.max(0, Math.round(n)))
}

function isScenario(v: unknown): v is ScenarioId {
  return SCENARIO_IDS.includes(v as ScenarioId)
}

function isAction(v: unknown): v is AlertActionId {
  return ALERT_ACTION_IDS.includes(v as AlertActionId)
}

function parseJourney(v: unknown): ActiveJourney | null {
  if (!isRecord(v) || typeof v.eta !== 'string' || typeof v.mode !== 'string') return null
  if (!(v.mode in DEFAULT_PREFERENCES.allowedModes)) return null
  return {
    mode: v.mode as TravelMode,
    eta: v.eta,
    startedAt: typeof v.startedAt === 'string' ? v.startedAt : SIMULATED_TIME,
  }
}

function parseResponse(v: unknown): AlertResponse | null {
  if (!isRecord(v) || !isScenario(v.scenario) || !isAction(v.action)) return null
  return { scenario: v.scenario, action: v.action, time: String(v.time ?? SIMULATED_TIME) }
}

function parseFeedback(v: unknown): FeedbackEntry[] {
  if (!Array.isArray(v)) return []
  return v.flatMap((e): FeedbackEntry[] => {
    if (!isRecord(e) || typeof e.id !== 'string' || !isScenario(e.scenario) || !isAction(e.action)) {
      return []
    }
    return [
      {
        id: e.id,
        scenario: e.scenario,
        action: e.action,
        time: String(e.time ?? SIMULATED_TIME),
        helpful: typeof e.helpful === 'boolean' ? e.helpful : null,
        reason: FEEDBACK_REASONS.includes(e.reason as FeedbackReason)
          ? (e.reason as FeedbackReason)
          : null,
      },
    ]
  })
}

const TRIAL_ROUTES: TrialRouteId[] = ['walk', 'lime', 'train']

function parseTrial(v: unknown): TrialState {
  if (!isRecord(v)) return DEFAULT_STATE.trial
  const status = ['not-started', 'active', 'later'].includes(v.status as string)
    ? (v.status as TrialState['status'])
    : 'not-started'
  const tried = Array.isArray(v.tried)
    ? v.tried.filter((r): r is TrialRouteId => TRIAL_ROUTES.includes(r as TrialRouteId))
    : []
  return { status, tried }
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return DEFAULT_STATE

    const feedbackLog = parseFeedback(parsed.feedbackLog)
    const pendingFeedbackId =
      typeof parsed.pendingFeedbackId === 'string' &&
      feedbackLog.some((f) => f.id === parsed.pendingFeedbackId)
        ? parsed.pendingFeedbackId
        : null

    const screen = SCREEN_IDS.includes(parsed.currentScreen as ScreenId)
      ? (parsed.currentScreen as ScreenId)
      : DEFAULT_STATE.currentScreen
    const scenario = SCENARIO_IDS.includes(parsed.activeScenario as ScenarioId)
      ? (parsed.activeScenario as ScenarioId)
      : DEFAULT_STATE.activeScenario

    const storedPrefs = isRecord(parsed.preferences) ? parsed.preferences : {}
    const storedModes = isRecord(storedPrefs.allowedModes) ? storedPrefs.allowedModes : {}
    const preferences: Preferences = {
      ...DEFAULT_PREFERENCES,
      ...(storedPrefs as Partial<Preferences>),
      allowedModes: {
        ...DEFAULT_PREFERENCES.allowedModes,
        ...(storedModes as Partial<Record<TravelMode, boolean>>),
      },
    }
    preferences.nudgeBudget = clampBudget(Number(preferences.nudgeBudget))

    const storedUi = isRecord(parsed.ui) ? (parsed.ui as Partial<UiState>) : {}
    const ui: UiState = {
      ...DEFAULT_UI,
      ...storedUi,
      // Deck export is a momentary presentation mode; never restore it.
      deckExport: false,
    }

    return {
      currentScreen: screen,
      activeScenario: scenario,
      preferences,
      ui,
      activeJourney: parseJourney(parsed.activeJourney),
      alertResponse: parseResponse(parsed.alertResponse),
      feedbackLog,
      pendingFeedbackId,
      trial: parseTrial(parsed.trial),
    }
  } catch {
    return DEFAULT_STATE
  }
}

function saveState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable (private browsing, quota). The app still works in memory.
  }
}

function clearStoredState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore: nothing to clear.
  }
}

interface InternalState extends PersistedState {
  /** In-session back stack; not persisted. */
  history: ScreenId[]
  /** Bumped on every scenario trigger or reset so screens start fresh. */
  scenarioRun: number
}

function initState(): InternalState {
  return { ...loadState(), history: [], scenarioRun: 0 }
}

export function ShiftProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InternalState>(initState)

  useEffect(() => {
    const { history: _history, scenarioRun: _run, ...persisted } = state
    saveState(persisted)
  }, [state])

  const navigate = useCallback((screen: ScreenId) => {
    setState((prev) =>
      prev.currentScreen === screen
        ? prev
        : { ...prev, currentScreen: screen, history: [...prev.history, prev.currentScreen] },
    )
  }, [])

  const goBack = useCallback(() => {
    setState((prev) => {
      if (prev.history.length === 0) return prev
      return {
        ...prev,
        currentScreen: prev.history[prev.history.length - 1],
        history: prev.history.slice(0, -1),
      }
    })
  }, [])

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setState((prev) => {
      const next = { ...prev.preferences, ...patch }
      next.nudgeBudget = clampBudget(next.nudgeBudget)
      next.nudgesSentToday = Math.max(0, Math.round(next.nudgesSentToday))
      return { ...prev, preferences: next }
    })
  }, [])

  const setAllowedMode = useCallback((mode: TravelMode, allowed: boolean) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        allowedModes: { ...prev.preferences.allowedModes, [mode]: allowed },
      },
    }))
  }, [])

  const triggerScenario = useCallback((id: ScenarioId) => {
    const scenario = SCENARIOS[id]
    setState((prev) => {
      let preferences: Preferences
      if (id === 'first-run') {
        preferences = {
          ...FIRST_RUN_PREFERENCES,
          nudgeBudget: prev.preferences.nudgeBudget,
        }
      } else {
        // Coming back from a fresh start restores the onboarded profile.
        const base =
          prev.activeScenario === 'first-run'
            ? {
                ...prev.preferences,
                homeAddress: DEFAULT_PREFERENCES.homeAddress,
                timetableImported: DEFAULT_PREFERENCES.timetableImported,
                lectureCount: DEFAULT_PREFERENCES.lectureCount,
                nudgesSentToday: DEFAULT_PREFERENCES.nudgesSentToday,
                notificationsEnabled: true,
                liveTransportEnabled: true,
                weatherLimeEnabled: true,
              }
            : prev.preferences
        preferences = { ...base, locationEnabled: id !== 'edge-location-off' }
      }
      return {
        ...prev,
        activeScenario: id,
        currentScreen: scenario.entryScreen,
        history: [],
        scenarioRun: prev.scenarioRun + 1,
        preferences,
        activeJourney: null,
        alertResponse: null,
        pendingFeedbackId: null,
        trial: id === 'new-home' ? DEFAULT_STATE.trial : prev.trial,
      }
    })
  }, [])

  const setTrialStatus = useCallback((status: TrialState['status']) => {
    setState((prev) => ({ ...prev, trial: { ...prev.trial, status } }))
  }, [])

  const toggleTrialRoute = useCallback((route: TrialRouteId) => {
    setState((prev) => {
      const tried = prev.trial.tried.includes(route)
        ? prev.trial.tried.filter((r) => r !== route)
        : [...prev.trial.tried, route]
      return { ...prev, trial: { ...prev.trial, tried } }
    })
  }, [])

  const deleteAllData = useCallback(() => {
    clearStoredState()
    setState((prev) => ({
      ...DEFAULT_STATE,
      activeScenario: 'first-run',
      currentScreen: 'onboarding',
      preferences: FIRST_RUN_PREFERENCES,
      history: [],
      scenarioRun: prev.scenarioRun + 1,
      ui: { ...prev.ui, deckExport: false },
    }))
  }, [])

  const respondToAlert = useCallback((action: AlertActionId, journey?: { mode: TravelMode; eta: string }) => {
    const meta = ALERT_ACTIONS[action]
    setState((prev) => {
      const time = SCENARIOS[prev.activeScenario].clockTime ?? SIMULATED_TIME
      let next: InternalState = {
        ...prev,
        alertResponse: { scenario: prev.activeScenario, action, time },
      }
      const startJourney = journey ?? meta.journey
      if (startJourney) {
        next.activeJourney = { ...startJourney, startedAt: time }
      }
      if (meta.asksFeedback) {
        const entry: FeedbackEntry = {
          id: `${Date.now().toString(36)}-${prev.feedbackLog.length}`,
          scenario: prev.activeScenario,
          action,
          time,
          helpful: null,
          reason: null,
        }
        next.feedbackLog = [...prev.feedbackLog, entry]
        next.pendingFeedbackId = entry.id
      }
      if (meta.to && meta.to !== prev.currentScreen) {
        next = {
          ...next,
          currentScreen: meta.to,
          history: [...prev.history, prev.currentScreen],
        }
      }
      return next
    })
  }, [])

  const endJourney = useCallback(() => {
    setState((prev) => ({ ...prev, activeJourney: null }))
  }, [])

  const updatePendingFeedback = useCallback(
    (patch: Partial<Pick<FeedbackEntry, 'helpful' | 'reason'>>) => {
      setState((prev) => {
        if (!prev.pendingFeedbackId) return prev
        return {
          ...prev,
          feedbackLog: prev.feedbackLog.map((f) =>
            f.id === prev.pendingFeedbackId ? { ...f, ...patch } : f,
          ),
        }
      })
    },
    [],
  )

  const submitFeedback = useCallback(
    (helpful: boolean) => updatePendingFeedback({ helpful, reason: null }),
    [updatePendingFeedback],
  )

  const setFeedbackReason = useCallback(
    (reason: FeedbackReason) => updatePendingFeedback({ reason }),
    [updatePendingFeedback],
  )

  const dismissFeedback = useCallback(() => {
    setState((prev) => ({ ...prev, pendingFeedbackId: null }))
  }, [])

  const setViewMode = useCallback((viewMode: ViewMode) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, viewMode } }))
  }, [])

  const toggleAnnotationMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, annotationMode: !prev.ui.annotationMode },
    }))
  }, [])

  const toggleTestMode = useCallback(() => {
    setState((prev) => {
      return { ...prev, ui: { ...prev.ui, testMode: !prev.ui.testMode } }
    })
  }, [])

  const setDeckExport = useCallback((deckExport: boolean) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, deckExport } }))
  }, [])

  /**
   * Returns the prototype to its first-launch state for the next participant.
   * Facilitator view settings (view mode, test mode) are kept so a running
   * study session is not interrupted.
   */
  const resetAppState = useCallback(() => {
    clearStoredState()
    setState((prev) => ({
      ...DEFAULT_STATE,
      history: [],
      scenarioRun: prev.scenarioRun + 1,
      ui: { ...prev.ui, deckExport: false },
    }))
  }, [])

  const value = useMemo<ShiftContextValue>(() => {
    const scenario = SCENARIOS[state.activeScenario]

    let feed: ShiftContextValue['feed']
    if (state.activeScenario === 'edge-offline') {
      feed = {
        status: 'offline',
        minutesAgo: FEED_MINUTES_AGO,
        label: `Offline · last updated ${LAST_SYNC_TIME}`,
      }
    } else if (state.activeScenario === 'edge-data-unavailable') {
      feed = { status: 'unavailable', minutesAgo: FEED_MINUTES_AGO, label: 'Some live times unavailable' }
    } else {
      feed = {
        status: 'live',
        minutesAgo: FEED_MINUTES_AGO,
        label: `Updated ${FEED_MINUTES_AGO} min ago`,
      }
    }

    const { history, scenarioRun, ...persisted } = state

    return {
      ...persisted,
      navigate,
      goBack,
      canGoBack: history.length > 0,
      scenarioRun,
      clock: { time: scenario.clockTime ?? SIMULATED_TIME, date: SIMULATED_DATE },
      feed,
      updatePreferences,
      setAllowedMode,
      triggerScenario,
      respondToAlert,
      endJourney,
      pendingFeedback: state.feedbackLog.find((f) => f.id === state.pendingFeedbackId) ?? null,
      submitFeedback,
      setFeedbackReason,
      dismissFeedback,
      setViewMode,
      toggleAnnotationMode,
      toggleTestMode,
      setDeckExport,
      resetAppState,
      setTrialStatus,
      toggleTrialRoute,
      deleteAllData,
    }
  }, [
    state,
    navigate,
    goBack,
    updatePreferences,
    setAllowedMode,
    triggerScenario,
    respondToAlert,
    endJourney,
    submitFeedback,
    setFeedbackReason,
    dismissFeedback,
    setViewMode,
    toggleAnnotationMode,
    toggleTestMode,
    setDeckExport,
    resetAppState,
    setTrialStatus,
    toggleTrialRoute,
    deleteAllData,
  ])

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>
}
