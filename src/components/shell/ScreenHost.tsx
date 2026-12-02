import { useEffect, useRef } from 'react'
import { useShift } from '../../context/useShift'
import { SCREENS } from '../../data/screens'
import { SCREEN_COMPONENTS } from '../../screens'
import { AnnotationOverlay } from '../AnnotationOverlay'

/** Renders the current screen in its own scroll container and resets scroll on navigation. */
export function ScreenHost() {
  const { currentScreen, scenarioRun, ui } = useShift()
  const scrollRef = useRef<HTMLDivElement>(null)
  const Screen = SCREEN_COMPONENTS[currentScreen]
  const showPins = ui.annotationMode && !ui.testMode

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [currentScreen])

  return (
    <div
      ref={scrollRef}
      className="scrollbar-none relative h-full overflow-y-auto overscroll-contain"
      aria-label={`Shift · ${SCREENS[currentScreen].title}`}
      role="region"
      data-study-surface=""
    >
      <Screen key={scenarioRun} />
      {showPins && <AnnotationOverlay screen={currentScreen} containerRef={scrollRef} />}
    </div>
  )
}
