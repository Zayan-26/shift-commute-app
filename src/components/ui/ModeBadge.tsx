import { BusFront, Car, Footprints, TrainFront } from 'lucide-react'
import { MODES, type TravelMode } from '../../data/modes'

function BikeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M15 6h2l1.5 11.5" />
      <path d="M5.5 17.5 9 9h7" />
      <path d="M9 9 12 17.5h6.5" />
    </svg>
  )
}

export function ModeIcon({ mode, className = 'size-4' }: { mode: TravelMode; className?: string }) {
  switch (mode) {
    case 'walk':
      return <Footprints className={className} aria-hidden="true" />
    case 'train':
      return <TrainFront className={className} aria-hidden="true" />
    case 'bus':
      return <BusFront className={className} aria-hidden="true" />
    case 'lime':
      return <BikeIcon className={className} />
    case 'car':
      return <Car className={className} aria-hidden="true" />
  }
}

/** Icon + text label (WALK, RAIL, BUS, LIME, TAXI): mode is never conveyed by colour alone. */
export function ModeBadge({ mode }: { mode: TravelMode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-mint px-2 py-1 text-sm font-bold tracking-wide text-forest">
      <ModeIcon mode={mode} />
      {MODES[mode].badge}
    </span>
  )
}
