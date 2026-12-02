import { ScreenPlaceholder } from '../components/ScreenPlaceholder'
import { useShift } from '../context/useShift'

export function ArrivedScreen() {
  const { endJourney } = useShift()
  return (
    <ScreenPlaceholder
      screen="arrived"
      planned={['Arrival time against lecture start', 'Short, calm confirmation']}
      next={[{ label: 'Done', to: 'home', onSelect: endJourney }]}
    />
  )
}
