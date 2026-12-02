import type { CSSProperties } from 'react'
import { TriggerConsole } from './components/console/TriggerConsole'
import { ShiftMark } from './components/ShiftMark'
import { AnnotationNotes } from './components/shell/AnnotationNotes'
import { ControlsDrawer } from './components/shell/ControlsDrawer'
import { DEVICE_H, DEVICE_W, DeviceFrame } from './components/shell/DeviceFrame'
import { ModeToggles } from './components/shell/ModeToggles'
import { ScreenHost } from './components/shell/ScreenHost'
import { useShift } from './context/useShift'
import { SCENARIOS } from './data/scenarios'
import { useFitScale } from './hooks/useFitScale'
import { useIsMobileViewport, useIsStandalone } from './hooks/useMediaQuery'
import { DeckGalleryView } from './screens/DeckGalleryView'

const FULLSCREEN_SAFE_AREA = {
  '--safe-top': 'env(safe-area-inset-top, 0px)',
  // Leaves room for the floating Controls pill so it never covers a primary action.
  '--safe-bottom': 'calc(env(safe-area-inset-bottom, 0px) + 64px)',
} as CSSProperties

/** Phone, installed app, or "Mobile Fullscreen": the app fills the screen like a native app. */
function FullscreenLayout({ forced }: { forced: boolean }) {
  return (
    <div className="flex h-dvh justify-center bg-pine">
      <div
        className="relative h-full w-full overflow-hidden bg-canvas md:max-w-[480px] md:shadow-2xl"
        style={FULLSCREEN_SAFE_AREA}
      >
        <ScreenHost />
      </div>
      <ControlsDrawer forcedFullscreen={forced} />
    </div>
  )
}

function Toolbar() {
  return (
    <header className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-surface px-5 py-2.5">
      <div className="flex items-center gap-3">
        <ShiftMark size={36} />
        <div className="leading-tight">
          <p className="text-base font-bold text-ink">Shift</p>
          <p className="text-sm text-ink-muted">Commute Companion · prototype</p>
        </div>
      </div>
      <div className="ml-auto">
        <ModeToggles />
      </div>
    </header>
  )
}

function DeviceStage() {
  const { ui } = useShift()
  const { ref, scale } = useFitScale<HTMLDivElement>(DEVICE_W, DEVICE_H, 24)
  const showNotes = ui.annotationMode && !ui.testMode

  return (
    <div className="flex min-h-0 min-w-0 flex-1 items-stretch gap-6 px-6">
      {showNotes && (
        <div className="hidden max-h-full w-80 shrink-0 self-center overflow-y-auto py-4 lg:block">
          <AnnotationNotes />
        </div>
      )}
      <div ref={ref} className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
        <DeviceFrame scale={scale} />
      </div>
    </div>
  )
}

function DesktopConsoleLayout() {
  const { ui, activeScenario } = useShift()

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <Toolbar />
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col" aria-label="Device preview">
          <DeviceStage />
          {ui.annotationMode && !ui.testMode && (
            <div className="px-6 pb-4 lg:hidden">
              <AnnotationNotes />
            </div>
          )}
        </main>
        <aside
          aria-labelledby="console-title"
          className="flex w-[400px] shrink-0 flex-col border-l border-line bg-canvas"
        >
          <div className="border-b border-line bg-surface px-5 py-4">
            <h2 id="console-title" className="text-lg font-bold text-ink">
              Live Data & Trigger Console
            </h2>
            <p className="text-sm text-ink-muted">
              Active: <span className="font-semibold text-ink">{SCENARIOS[activeScenario].label}</span>
            </p>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <TriggerConsole />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default function App() {
  const { ui } = useShift()
  const isMobile = useIsMobileViewport()
  const isStandalone = useIsStandalone()
  const forcedFullscreen = isMobile || isStandalone

  if (forcedFullscreen || ui.viewMode === 'mobile-fullscreen') {
    return <FullscreenLayout forced={forcedFullscreen} />
  }
  if (ui.deckExport) {
    return <DeckGalleryView />
  }
  return <DesktopConsoleLayout />
}
