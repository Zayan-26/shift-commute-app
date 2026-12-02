import { CircleCheck, Info, TriangleExclamationPoint } from 'lucide-react'

export type StatusTone = 'ok' | 'warn' | 'neutral'

const STYLES: Record<StatusTone, string> = {
  ok: 'bg-mint text-forest',
  warn: 'border border-amber-border bg-amber-fill text-amber-text',
  neutral: 'border border-line bg-canvas text-ink-muted',
}

const ICONS = { ok: CircleCheck, warn: TriangleExclamationPoint, neutral: Info }

/** Status always pairs an icon with visible text, never colour alone. */
export function StatusBadge({ tone, label }: { tone: StatusTone; label: string }) {
  const Icon = ICONS[tone]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap ${STYLES[tone]}`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  )
}
