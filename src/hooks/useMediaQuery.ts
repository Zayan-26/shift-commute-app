import { useSyncExternalStore } from 'react'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** True on narrow screens (< 768px). */
export function useIsMobileViewport(): boolean {
  return useMediaQuery('(max-width: 767.98px)')
}

/** True when launched from the home screen as an installed app. */
export function useIsStandalone(): boolean {
  const displayStandalone = useMediaQuery('(display-mode: standalone)')
  const iosStandalone =
    typeof navigator !== 'undefined' &&
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  return displayStandalone || iosStandalone
}
