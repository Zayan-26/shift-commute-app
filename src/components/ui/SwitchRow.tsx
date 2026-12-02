import { useId, type ReactNode } from 'react'

interface SwitchRowProps {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  /** Optional leading visual such as a mode badge or icon. */
  leading?: ReactNode
}

/** Labelled on/off switch card with visible On/Off text, never colour alone. */
export function SwitchRow({ label, description, checked, onChange, leading }: SwitchRowProps) {
  const descId = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={description ? descId : undefined}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-left hover:bg-canvas"
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">{label}</span>
        {description && (
          <span id={descId} className="block text-base text-ink-muted">
            {description}
          </span>
        )}
      </span>
      <span className="text-sm font-semibold text-ink-muted" aria-hidden="true">
        {checked ? 'On' : 'Off'}
      </span>
      <span
        aria-hidden="true"
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-forest' : 'bg-line'
        }`}
      >
        <span
          className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  )
}
