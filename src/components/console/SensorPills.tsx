import {
  BusFront,
  CalendarDays,
  Clock,
  Cloud,
  CloudRain,
  MapPin,
  MapPinOff,
  TrainFront,
  Wifi,
  WifiOff,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { useShift } from '../../context/useShift'
import { ModeIcon } from '../ui/ModeBadge'

interface Source {
  label: string
  value: string
  icon: ComponentType<{ className?: string }>
  ok: boolean
}

const LimeIcon = ({ className }: { className?: string }) => (
  <ModeIcon mode="lime" className={className} />
)

/** Live data sources named in plain language, with the state each one is in. */
export function SensorPills() {
  const { preferences, feed, clock, activeScenario } = useShift()
  const offline = feed.status === 'offline'
  const railDown = feed.status === 'unavailable'
  const rainy = activeScenario === 'rain-warning' || activeScenario === 'train-cancelled'

  const sources: Source[] = [
    { label: 'Clock', value: `${clock.time} · Mon 23 Nov`, icon: Clock, ok: true },
    {
      label: 'Connection',
      value: offline ? 'Offline' : 'Online',
      icon: offline ? WifiOff : Wifi,
      ok: !offline,
    },
    {
      label: 'TfWM live buses',
      value: offline
        ? 'Last updated 08:12'
        : activeScenario === 'bus-delay'
          ? 'Live · Bus 63 8 min late'
          : 'Live',
      icon: BusFront,
      ok: !offline && activeScenario !== 'bus-delay',
    },
    {
      label: 'National Rail',
      value: offline
        ? 'Last updated 08:12'
        : railDown
          ? 'Unavailable'
          : activeScenario === 'train-cancelled'
            ? 'Live · 08:41 cancelled'
            : 'Live',
      icon: TrainFront,
      ok: !offline && !railDown && activeScenario !== 'train-cancelled',
    },
    {
      label: 'Met Office weather',
      value: rainy ? '80% rain at 08:50' : 'Dry until 10:00',
      icon: rainy ? CloudRain : Cloud,
      ok: !rainy,
    },
    {
      label: 'Lime e-bikes',
      value: offline
        ? 'Last updated 08:12'
        : preferences.allowedModes.lime
          ? '2 at Bournbrook'
          : 'Off in Control',
      icon: LimeIcon,
      ok: !offline,
    },
    {
      label: 'Phone GPS & activity',
      value: preferences.locationEnabled ? 'On' : 'Off · postcode only',
      icon: preferences.locationEnabled ? MapPin : MapPinOff,
      ok: preferences.locationEnabled,
    },
    {
      label: 'UoB timetable',
      value: preferences.timetableImported
        ? `${preferences.lectureCount} lectures`
        : 'Not connected',
      icon: CalendarDays,
      ok: preferences.timetableImported,
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-2" aria-label="Live data sources">
      {sources.map(({ label, value, icon: Icon, ok }) => (
        <li
          key={label}
          className={`flex min-h-11 items-start gap-2.5 rounded-xl border px-3 py-2 ${
            ok ? 'border-line bg-surface' : 'border-amber-border bg-amber-fill'
          }`}
        >
          <span className={ok ? 'text-forest' : 'text-amber-text'} aria-hidden="true">
            <Icon className="mt-0.5 size-4 shrink-0" />
          </span>
          <span className="min-w-0">
            <span className={`block text-sm font-medium ${ok ? 'text-ink-muted' : 'text-amber-text'}`}>
              {label}
            </span>
            <span className={`block text-sm font-semibold ${ok ? 'text-ink' : 'text-amber-text'}`}>
              {value}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
