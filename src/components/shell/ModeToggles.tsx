import { FlaskConical, Maximize2, Presentation, StickyNote, type LucideIcon } from 'lucide-react'
import { useShift } from '../../context/useShift'

interface ToggleProps {
  label: string
  icon: LucideIcon
  pressed: boolean
  onClick: () => void
  compact?: boolean
}

function Toggle({ label, icon: Icon, pressed, onClick, compact }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${
        pressed
          ? 'border-forest bg-forest text-white hover:bg-forest-hover'
          : 'border-line bg-surface text-ink hover:bg-canvas'
      } ${compact ? 'justify-between' : ''}`}
    >
      <span className="inline-flex items-center gap-2">
        <Icon className="size-4" aria-hidden="true" />
        {label}
      </span>
      <span
        className={`rounded-md px-1.5 py-0.5 text-sm font-bold ${
          pressed ? 'bg-white/15 text-white' : 'bg-canvas text-ink-muted'
        }`}
      >
        {pressed ? 'On' : 'Off'}
      </span>
    </button>
  )
}

interface ModeTogglesProps {
  /** Hide the fullscreen toggle where fullscreen is forced (phone or installed app). */
  showFullscreen?: boolean
  showDeckExport?: boolean
  layout?: 'row' | 'stack'
}

export function ModeToggles({
  showFullscreen = true,
  showDeckExport = true,
  layout = 'row',
}: ModeTogglesProps) {
  const { ui, setViewMode, toggleAnnotationMode, setDeckExport, toggleTestMode } = useShift()
  const compact = layout === 'stack'

  return (
    <div
      className={layout === 'row' ? 'flex flex-wrap items-center gap-2' : 'grid grid-cols-1 gap-2'}
      role="group"
      aria-label="View modes"
    >
      {showFullscreen && (
        <Toggle
          label="Mobile Fullscreen"
          icon={Maximize2}
          pressed={ui.viewMode === 'mobile-fullscreen'}
          onClick={() =>
            setViewMode(ui.viewMode === 'mobile-fullscreen' ? 'desktop-console' : 'mobile-fullscreen')
          }
          compact={compact}
        />
      )}
      <Toggle
        label="Annotation Mode"
        icon={StickyNote}
        pressed={ui.annotationMode}
        onClick={toggleAnnotationMode}
        compact={compact}
      />
      {showDeckExport && (
        <Toggle
          label="Deck Export View"
          icon={Presentation}
          pressed={ui.deckExport}
          onClick={() => setDeckExport(!ui.deckExport)}
          compact={compact}
        />
      )}
      <Toggle
        label="Usability Test Mode"
        icon={FlaskConical}
        pressed={ui.testMode}
        onClick={toggleTestMode}
        compact={compact}
      />
    </div>
  )
}
