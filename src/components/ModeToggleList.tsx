import { useShift } from '../context/useShift'
import { MODES, type TravelMode } from '../data/modes'
import { ModeBadge } from './ui/ModeBadge'
import { SwitchRow } from './ui/SwitchRow'

const ORDER: TravelMode[] = ['walk', 'train', 'bus', 'lime', 'car']

/** Switches for the ways the student is happy to travel. Switched-off modes are never suggested. */
export function ModeToggleList() {
  const { preferences, setAllowedMode } = useShift()

  return (
    <ul className="flex flex-col gap-2">
      {ORDER.map((mode) => (
        <li key={mode}>
          <SwitchRow
            label={MODES[mode].label}
            checked={preferences.allowedModes[mode]}
            onChange={(on) => setAllowedMode(mode, on)}
            leading={<ModeBadge mode={mode} />}
          />
        </li>
      ))}
    </ul>
  )
}
