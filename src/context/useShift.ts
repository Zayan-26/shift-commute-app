import { useContext } from 'react'
import { ShiftContext, type ShiftContextValue } from './shiftState'

export function useShift(): ShiftContextValue {
  const value = useContext(ShiftContext)
  if (!value) {
    throw new Error('useShift must be used inside <ShiftProvider>')
  }
  return value
}
