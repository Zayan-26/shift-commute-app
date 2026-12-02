import type { CSSProperties } from 'react'
import { useShift } from '../../context/useShift'
import { SCREENS } from '../../data/screens'
import { ScreenHost } from './ScreenHost'
import { StatusBar } from './StatusBar'

export const SCREEN_W = 393
export const SCREEN_H = 852
export const BEZEL = 12
export const DEVICE_W = SCREEN_W + BEZEL * 2
export const DEVICE_H = SCREEN_H + BEZEL * 2

/** iPhone-proportioned frame: 393×852 screen, Dynamic Island, status bar and home indicator. */
export function DeviceFrame({ scale = 1 }: { scale?: number }) {
  const { currentScreen, clock } = useShift()
  const dark = SCREENS[currentScreen].dark === true

  const screenVars = {
    '--safe-top': '54px',
    '--safe-bottom': '34px',
  } as CSSProperties

  return (
    <div style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }} className="shrink-0">
      <div
        className="relative origin-top-left rounded-[67px] bg-ink p-3 shadow-[0_30px_60px_-20px_rgba(13,35,27,0.45),0_0_0_1px_rgba(255,255,255,0.06)_inset]"
        style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${scale})` }}
      >
        <div
          className="relative h-full w-full overflow-hidden rounded-[55px] bg-canvas"
          style={screenVars}
        >
          <StatusBar time={clock.time} dark={dark} />
          <div
            className="absolute top-[11px] left-1/2 z-30 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black"
            aria-hidden="true"
          />
          <ScreenHost />
          <div
            className={`pointer-events-none absolute bottom-2 left-1/2 z-30 h-[5px] w-[134px] -translate-x-1/2 rounded-full ${dark ? 'bg-white' : 'bg-ink'}`}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  )
}
