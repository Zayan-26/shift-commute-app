import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useShift } from '../context/useShift'
import { SCREENS, type ScreenId } from '../data/screens'
import { ScreenHeader } from './ui/ScreenHeader'
import { TabBar } from './ui/TabBar'

interface ScreenPlaceholderProps {
  screen: ScreenId
  /** Sections this screen will contain once built. */
  planned: string[]
  /** Onward navigation used to walk the flow end to end. */
  next?: { label: string; to: ScreenId; onSelect?: () => void }[]
  /** Tab-level screens show the bottom tab bar instead of a back button. */
  tabBar?: boolean
  children?: ReactNode
}

export function ScreenPlaceholder({
  screen,
  planned,
  next = [],
  tabBar = false,
  children,
}: ScreenPlaceholderProps) {
  const { navigate } = useShift()
  const meta = SCREENS[screen]

  return (
    <div
      className={`flex min-h-full flex-col bg-canvas pt-[var(--safe-top)] ${
        tabBar ? '' : 'pb-[var(--safe-bottom)]'
      }`}
    >
      <ScreenHeader showBack={!tabBar} />

      <main className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-6">
        <div data-annotate="placeholder-title">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
            {meta.title}
          </h1>
          <p className="mt-1 text-base text-ink-muted">{meta.purpose}</p>
        </div>

        {children}

        <section
          data-annotate="placeholder-planned"
          aria-label="Planned content"
          className="rounded-2xl border border-dashed border-line bg-surface p-4"
        >
          <p className="text-sm font-semibold tracking-wide text-ink-muted uppercase">
            Placeholder · planned content
          </p>
          <ul className="mt-2 space-y-2">
            {planned.map((item) => (
              <li key={item} className="flex gap-2 text-base text-ink">
                <span
                  className="mt-2.5 size-1.5 shrink-0 rounded-full bg-forest"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {next.length > 0 && (
          <nav data-annotate="placeholder-next" aria-label="Continue" className="mt-auto flex flex-col gap-2 pt-2">
            {next.map((link, i) => (
              <button
                key={link.to}
                type="button"
                onClick={() => {
                  link.onSelect?.()
                  navigate(link.to)
                }}
                className={
                  i === 0
                    ? 'inline-flex min-h-12 items-center justify-between rounded-2xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover'
                    : 'inline-flex min-h-12 items-center justify-between rounded-2xl border border-line bg-surface px-4 text-base font-semibold text-forest hover:bg-mint'
                }
              >
                {link.label}
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            ))}
          </nav>
        )}
      </main>

      {tabBar && <TabBar />}
    </div>
  )
}
