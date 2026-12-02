import type { ComponentType } from 'react'
import type { ScreenId } from '../data/screens'
import { ArrivedScreen } from './ArrivedScreen'
import { FreshStartScreen } from './FreshStartScreen'
import { HomeScreen } from './HomeScreen'
import { LiveJourneyScreen } from './LiveJourneyScreen'
import { LockScreen } from './LockScreen'
import { OnboardingScreen } from './OnboardingScreen'
import { PlanBScreen } from './PlanBScreen'
import { PreferencesScreen } from './PreferencesScreen'
import { RainAlertScreen } from './RainAlertScreen'
import { RecapScreen } from './RecapScreen'

export const SCREEN_COMPONENTS: Record<ScreenId, ComponentType> = {
  'lock-screen': LockScreen,
  'plan-b': PlanBScreen,
  'rain-alert': RainAlertScreen,
  onboarding: OnboardingScreen,
  control: PreferencesScreen,
  home: HomeScreen,
  'fresh-start': FreshStartScreen,
  recap: RecapScreen,
  'live-journey': LiveJourneyScreen,
  arrived: ArrivedScreen,
}
