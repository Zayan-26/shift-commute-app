import { Printer, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { DEVICE_H, DEVICE_W, DeviceFrame } from '../components/shell/DeviceFrame'
import {
  DEFAULT_PREFERENCES,
  DEFAULT_STATE,
  FEED_MINUTES_AGO,
  FIRST_RUN_PREFERENCES,
  SIMULATED_DATE,
  SIMULATED_TIME,
  ShiftContext,
  type ShiftContextValue,
} from '../context/shiftState'
import { useShift } from '../context/useShift'
import { ANNOTATIONS } from '../data/annotations'
import { SCENARIOS, type ScenarioId } from '../data/scenarios'
import { SCREENS, SCREEN_IDS, type ScreenId } from '../data/screens'
import { useFitScale } from '../hooks/useFitScale'

/** The scenario each screen is shown in for the deck. */
const DECK_SCENARIO: Record<ScreenId, ScenarioId> = {
  'lock-screen': 'normal-leave',
  'plan-b': 'train-cancelled',
  'rain-alert': 'rain-warning',
  onboarding: 'first-run',
  control: 'bus-delay',
  home: 'bus-delay',
  'fresh-start': 'new-home',
  recap: 'bus-delay',
  'live-journey': 'train-cancelled',
  arrived: 'train-cancelled',
}

const POSTER: { screen: ScreenId; caption: string }[] = [
  { screen: 'lock-screen', caption: 'Leave now' },
  { screen: 'plan-b', caption: 'Plan B' },
  { screen: 'rain-alert', caption: 'Rain-aware 80%' },
  { screen: 'fresh-start', caption: 'Fresh start' },
]

/** Screens that sit under a previous screen in the flow and show a Back button. */
const HAS_BACK: ScreenId[] = ['plan-b', 'rain-alert', 'live-journey', 'arrived']

const noop = () => {}

/**
 * A frozen copy of the app state for one screen, so every preview renders
 * the right scenario at once and nothing in the gallery changes the live app.
 */
function PreviewScreen({
  screen,
  annotate,
  scale,
}: {
  screen: ScreenId
  annotate: boolean
  scale: number
}) {
  const base = useShift()
  const value = useMemo<ShiftContextValue>(() => {
    const scenarioId = DECK_SCENARIO[screen]
    const scenario = SCENARIOS[scenarioId]
    return {
      ...base,
      ...DEFAULT_STATE,
      currentScreen: screen,
      activeScenario: scenarioId,
      preferences: screen === 'onboarding' ? FIRST_RUN_PREFERENCES : DEFAULT_PREFERENCES,
      ui: { ...base.ui, annotationMode: annotate, testMode: false, deckExport: false },
      activeJourney:
        screen === 'live-journey' ? { mode: 'lime', eta: '08:48', startedAt: '08:24' } : null,
      clock: { time: scenario.clockTime ?? SIMULATED_TIME, date: SIMULATED_DATE },
      feed: { status: 'live', minutesAgo: FEED_MINUTES_AGO, label: `Updated ${FEED_MINUTES_AGO} min ago` },
      canGoBack: HAS_BACK.includes(screen),
      scenarioRun: 0,
      pendingFeedback: null,
      navigate: noop,
      goBack: noop,
      updatePreferences: noop,
      setAllowedMode: noop,
      triggerScenario: noop,
      respondToAlert: noop,
      endJourney: noop,
      submitFeedback: noop,
      setFeedbackReason: noop,
      dismissFeedback: noop,
      setTrialStatus: noop,
      toggleTrialRoute: noop,
      deleteAllData: noop,
      resetAppState: noop,
    }
  }, [base, screen, annotate])

  return (
    <ShiftContext.Provider value={value}>
      <div inert>
        <DeviceFrame scale={scale} />
      </div>
    </ShiftContext.Provider>
  )
}

function AnnotationTable({ screen }: { screen: ScreenId }) {
  return (
    <table className="w-full border-collapse text-left text-sm">
      <caption className="sr-only">Design rationale for {SCREENS[screen].title}</caption>
      <thead>
        <tr className="border-b-2 border-forest text-sm text-forest">
          <th scope="col" className="w-10 py-2 pr-2 font-bold">
            #
          </th>
          <th scope="col" className="py-2 pr-3 font-bold">Finding</th>
          <th scope="col" className="py-2 pr-3 font-bold">Design choice</th>
          <th scope="col" className="py-2 font-bold">Principle</th>
        </tr>
      </thead>
      <tbody>
        {ANNOTATIONS[screen].map((a, i) => (
          <tr key={a.target} className="border-b border-line align-top">
            <th scope="row" className="py-3 pr-2">
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-amber-text text-sm font-bold text-white">
                {i + 1}
              </span>
            </th>
            <td className="py-3 pr-3 text-ink">{a.finding}</td>
            <td className="py-3 pr-3 text-ink">{a.designChoice}</td>
            <td className="py-3 font-semibold text-forest">{a.principle}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const SLIDE_SCALE = 0.62

function SlidesTab() {
  return (
    <div className="flex flex-col items-center gap-8 px-6 py-8 print:gap-0 print:p-0">
      {SCREEN_IDS.map((screen, i) => (
        <section
          key={screen}
          aria-labelledby={`slide-${screen}`}
          className="flex w-full max-w-[1280px] break-inside-avoid gap-8 rounded-2xl border border-line bg-white p-8 print:break-after-page print:rounded-none print:border-0"
        >
          <div className="shrink-0">
            <PreviewScreen screen={screen} annotate scale={SLIDE_SCALE} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div>
              <p className="text-sm font-bold tracking-wide text-ink-muted uppercase">
                Screen {i + 1} of {SCREEN_IDS.length}
              </p>
              <h2 id={`slide-${screen}`} className="text-[28px] leading-tight font-bold text-ink">
                {SCREENS[screen].title}
              </h2>
              <p className="text-base text-ink-muted">{SCREENS[screen].purpose}</p>
            </div>
            <AnnotationTable screen={screen} />
          </div>
        </section>
      ))}
    </div>
  )
}

const POSTER_GAP = 56

function PosterTab() {
  const [actual, setActual] = useState(false)
  const rowW = POSTER.length * DEVICE_W + (POSTER.length - 1) * POSTER_GAP
  const { ref, scale: fit } = useFitScale<HTMLDivElement>(rowW, DEVICE_H, 32)
  const scale = actual ? 1 : fit

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-center gap-2 py-3 print:hidden" role="group" aria-label="Poster size">
        {[
          { label: 'Fit to window', on: !actual, set: () => setActual(false) },
          { label: 'Actual size (1:1)', on: actual, set: () => setActual(true) },
        ].map((b) => (
          <button
            key={b.label}
            type="button"
            aria-pressed={b.on}
            onClick={b.set}
            className={`min-h-11 rounded-xl border px-4 text-sm font-semibold ${
              b.on ? 'border-forest bg-forest text-white' : 'border-line bg-white text-ink hover:bg-canvas'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
      <div ref={ref} className={`flex min-h-0 flex-1 bg-white ${actual ? 'overflow-auto' : 'overflow-hidden'}`}>
        <div
          className="m-auto flex shrink-0 items-start p-8"
          style={{ gap: POSTER_GAP * scale }}
          aria-label="Poster hero screens"
        >
          {POSTER.map((p) => (
            <figure key={p.screen} className="m-0">
              <PreviewScreen screen={p.screen} annotate={false} scale={scale} />
              <figcaption className="sr-only">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}

type Tab = 'slides' | 'poster'

const TABS: { id: Tab; label: string }[] = [
  { id: 'slides', label: 'All 10 Annotated Screens' },
  { id: 'poster', label: 'Poster 4-Screen Capture' },
]

function TabButton({
  tab,
  selected,
  onSelect,
  onKeyDown,
  panelId,
  buttonRef,
  children,
}: {
  buttonRef: (el: HTMLButtonElement | null) => void
  tab: Tab
  selected: boolean
  onSelect: () => void
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void
  panelId: string
  children: ReactNode
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      id={`deck-tab-${tab}`}
      aria-selected={selected}
      aria-controls={panelId}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`min-h-11 rounded-xl px-4 text-sm font-semibold ${
        selected ? 'bg-forest text-white' : 'text-ink hover:bg-canvas'
      }`}
    >
      {children}
    </button>
  )
}

/** Deck Export View: annotated slides for the deck and a clean four-screen poster row. */
export function DeckGalleryView() {
  const { setDeckExport } = useShift()
  const [tab, setTab] = useState<Tab>('slides')
  const panelId = useId()
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ slides: null, poster: null })

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setDeckExport(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setDeckExport])

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next: Tab = tab === 'slides' ? 'poster' : 'slides'
    setTab(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className={`flex h-dvh flex-col ${tab === 'poster' ? 'bg-white' : 'bg-canvas'} print:h-auto print:bg-white`}>
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-white px-5 py-2.5 print:hidden">
        <h1 className="text-base font-bold text-ink">Deck Export View</h1>
        <div role="tablist" aria-label="Export layout" className="flex gap-1 rounded-2xl border border-line p-1">
          {TABS.map((t) => (
            <TabButton
                key={t.id}
                buttonRef={(el) => {
                  tabRefs.current[t.id] = el
                }}
                tab={t.id}
                selected={tab === t.id}
                onSelect={() => setTab(t.id)}
                onKeyDown={onTabKey}
                panelId={panelId}
              >
                {t.label}
              </TabButton>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          {tab === 'slides' && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print or save PDF
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeckExport(false)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas"
          >
            <X className="size-4" aria-hidden="true" />
            Exit deck view
          </button>
        </div>
      </header>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`deck-tab-${tab}`}
        className={`flex min-h-0 flex-1 flex-col ${tab === 'slides' ? 'overflow-y-auto print:overflow-visible' : ''}`}
      >
        {tab === 'slides' ? <SlidesTab /> : <PosterTab />}
      </div>
    </div>
  )
}
