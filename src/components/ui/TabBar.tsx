import { ChartColumn, House, SlidersHorizontal, Sprout, type LucideIcon } from 'lucide-react'
import { useShift } from '../../context/useShift'
import type { ScreenId } from '../../data/screens'

const TABS: { id: ScreenId; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Today', icon: House },
  { id: 'fresh-start', label: 'Fresh Start', icon: Sprout },
  { id: 'recap', label: 'Recap', icon: ChartColumn },
  { id: 'control', label: 'Control', icon: SlidersHorizontal },
]

/** Bottom tab bar: icon + text on every tab, 44px minimum targets. */
export function TabBar() {
  const { currentScreen, navigate } = useShift()

  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-10 mt-auto border-t border-line bg-surface/95 pb-[var(--safe-bottom)] backdrop-blur"
    >
      <ul className="grid grid-cols-4">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = id === currentScreen
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 pt-1.5 pb-1 text-sm ${
                  active ? 'font-bold text-forest' : 'font-medium text-ink-muted hover:text-ink'
                }`}
              >
                <span
                  className={`inline-flex h-7 w-12 items-center justify-center rounded-full ${
                    active ? 'bg-mint' : ''
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
