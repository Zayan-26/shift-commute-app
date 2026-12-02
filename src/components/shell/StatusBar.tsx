interface StatusBarProps {
  time: string
  dark: boolean
}

/** iOS-style status bar for the desktop device frame: time, 5G and 81% battery. */
export function StatusBar({ time, dark }: StatusBarProps) {
  const color = dark ? 'text-white' : 'text-ink'
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[54px] items-center justify-between px-8 pt-1.5 ${color}`}
      aria-hidden="true"
    >
      <span className="w-[100px] text-center text-[17px] font-semibold tabular-nums">{time}</span>
      <span className="flex w-[100px] items-center justify-center gap-1.5">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <span className="text-[15px] font-semibold">5G</span>
        <span className="relative flex items-center">
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
            <rect
              x="0.5"
              y="0.5"
              width="23"
              height="12"
              rx="3.5"
              stroke="currentColor"
              strokeOpacity="0.4"
            />
            <rect x="2" y="2" width={20 * 0.81} height="9" rx="2" fill="currentColor" />
            <path d="M25 4.5v4a2 2 0 0 0 0-4Z" fill="currentColor" fillOpacity="0.4" />
          </svg>
        </span>
        <span className="text-[13px] font-semibold tabular-nums">81%</span>
      </span>
    </div>
  )
}
