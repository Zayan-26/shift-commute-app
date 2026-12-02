import { JourneyBanner } from '../components/JourneyBanner'
import { ScreenPlaceholder } from '../components/ScreenPlaceholder'

export function LiveJourneyScreen() {
  return (
    <ScreenPlaceholder
      screen="live-journey"
      planned={[
        'Current step and time to next step',
        'Live updates if the journey changes on the way',
        'Plain-language guidance to Arts Building, LR3',
      ]}
      next={[{ label: 'I have arrived', to: 'arrived' }]}
    >
      <JourneyBanner />
    </ScreenPlaceholder>
  )
}
