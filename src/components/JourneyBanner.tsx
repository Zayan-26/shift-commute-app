import { ChevronRight, Navigation } from 'lucide-react'
import { useShift } from '../context/useShift'
import { MODES } from '../data/modes'

/** Active journey strip: "Journey started · ETA 08:55". */
export function JourneyBanner() {
  const { activeJourney, navigate } = useShift()
  if (!activeJourney) return null

  return (
    <button
      type="button"
      onClick={() => navigate('live-journey')}
      className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-forest px-4 py-3 text-left text-white hover:bg-forest-hover"
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15">
        <Navigation className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold">
          Journey started · ETA {activeJourney.eta}
        </span>
        <span className="block text-base text-mint">
          {MODES[activeJourney.mode].name} to Arts Building, LR3
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
    </button>
  )
}
