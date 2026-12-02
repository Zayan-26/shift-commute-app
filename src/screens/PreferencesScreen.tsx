import { ChevronDown, MapPinOff, RotateCcw, ShieldCheck, Trash } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { ModeToggleList } from '../components/ModeToggleList'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { Segmented } from '../components/ui/Segmented'
import { Sheet } from '../components/ui/Sheet'
import { SwitchRow } from '../components/ui/SwitchRow'
import { TabBar } from '../components/ui/TabBar'
import { useShift } from '../context/useShift'
import { PRIVACY_PROMISE } from './OnboardingScreen'

interface LogEntry {
  time: string
  title: string
  rule: string
  sources: string
  outcome: string
}

const TRANSPARENCY_LOG: LogEntry[] = [
  {
    time: '08:24',
    title: 'Plan B',
    rule: 'Rule: Train cancelled (National Rail) AND lecture in under 30 min (UoB timetable) → offer nearest Lime e-bike.',
    sources: 'National Rail, UoB timetable, Lime e-bikes',
    outcome: 'Sent to your lock screen. Counted as 1 of your daily alerts.',
  },
  {
    time: '08:15',
    title: 'Rain alert',
    rule: 'Rule: 80% chance of rain at 08:50 (Met Office) overlaps walk window → leave 6 min earlier.',
    sources: 'Met Office weather, UoB timetable, your usual walk',
    outcome: 'Sent to your lock screen. Counted as 1 of your daily alerts.',
  },
]

function Section({
  title,
  children,
  annotate,
}: {
  title: string
  children: ReactNode
  annotate?: string
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} data-annotate={annotate} className="flex flex-col gap-2">
      <h2 id={id} className="text-lg font-bold text-ink">
        {title}
      </h2>
      {children}
    </section>
  )
}

function LogItem({ entry }: { entry: LogEntry }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <li className="rounded-xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-12 w-full items-start gap-3 px-3 py-3 text-left"
      >
        <span className="text-base font-bold text-ink tabular-nums">{entry.time}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-ink">{entry.title}</span>
          <span className="block text-base text-ink">{entry.rule}</span>
        </span>
        <ChevronDown
          className={`mt-1 size-5 shrink-0 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <dl id={panelId} hidden={!open} className="border-t border-line px-3 py-2 text-base">
        <dt className="font-bold text-ink-muted">Sources</dt>
        <dd className="mb-1 text-ink">{entry.sources}</dd>
        <dt className="font-bold text-ink-muted">What happened</dt>
        <dd className="text-ink">{entry.outcome}</dd>
      </dl>
    </li>
  )
}

/** Screen 5: Preferences, reached from the Control tab. */
export function PreferencesScreen() {
  const { preferences, updatePreferences, deleteAllData, navigate } = useShift()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const postcode = preferences.homeAddress || 'your postcode'

  return (
    <div className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)]">
      <ScreenHeader showBack={false} />

      <main className="flex flex-1 flex-col gap-6 px-4 pt-2 pb-6">
        <div className="px-1">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">Control</h1>
          <p className="mt-1 text-base text-ink-muted">
            You decide when Shift speaks up, and what it uses.
          </p>
        </div>

        <Section title="Nudge budget" annotate="control-budget">
          <Segmented
            label="Maximum alerts per day"
            value={preferences.nudgeBudget}
            onChange={(n) => updatePreferences({ nudgeBudget: n })}
            options={[0, 1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
          />
          <p className="px-1 text-base text-ink" aria-live="polite">
            <span className="font-bold">
              {Math.min(preferences.nudgesSentToday, preferences.nudgeBudget)} of{' '}
              {preferences.nudgeBudget}
            </span>{' '}
            nudges used today
          </p>
        </Section>

        <Section title="Quiet hours">
          <SwitchRow
            label="Never alert during lectures"
            description="Uses your UoB timetable"
            checked={preferences.quietDuringLectures}
            onChange={(on) => updatePreferences({ quietDuringLectures: on })}
          />
          <SwitchRow
            label="Night quiet hours (22:00–07:00)"
            checked={preferences.nightQuietHours}
            onChange={(on) => updatePreferences({ nightQuietHours: on })}
          />
        </Section>

        <Section title="Only when something changes">
          <SwitchRow
            label="Only when something changes"
            description="Silent if your usual journey is fine today"
            checked={preferences.onlyWhenChanged}
            onChange={(on) => updatePreferences({ onlyWhenChanged: on })}
          />
        </Section>

        <Section title="Ways I’m happy to travel">
          <p className="px-1 text-base text-ink-muted">
            Shift never suggests a way you’ve switched off.
          </p>
          <ModeToggleList />
        </Section>

        <Section title="Why did I get this?" annotate="control-log">
          <p className="px-1 text-base text-ink-muted">The exact rule behind each recent alert.</p>
          <ul className="flex flex-col gap-2" aria-label="Recent alert rules">
            {TRANSPARENCY_LOG.map((entry) => (
              <LogItem key={entry.time} entry={entry} />
            ))}
          </ul>
        </Section>

        <Section title="Privacy & data sources" annotate="control-privacy">
          <p className="flex items-start gap-3 rounded-2xl border-2 border-forest bg-mint p-4 text-base font-semibold text-forest">
            <ShieldCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
            {PRIVACY_PROMISE}
          </p>
          <SwitchRow
            label="Phone GPS and activity"
            description="To know where you’re starting from and stop nudging once you’ve left"
            checked={preferences.locationEnabled}
            onChange={(on) => updatePreferences({ locationEnabled: on })}
          />
          {!preferences.locationEnabled && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-base text-ink"
            >
              <MapPinOff className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
              <span>
                <span className="font-bold">Postcode-only mode.</span> Shift plans from {postcode}.
                Core alerts still work.
              </span>
            </p>
          )}
          <button
            type="button"
            onClick={() => navigate('onboarding')}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            Run set-up again
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-amber-border bg-surface px-4 text-base font-semibold text-amber-text hover:bg-amber-fill"
          >
            <Trash className="size-5" aria-hidden="true" />
            Delete all on-device data
          </button>
        </Section>

        <p className="px-1 text-base text-ink-muted">
          Built on open TfWM, National Rail and Met Office data, ready to partner with UoB
          Sustainable Travel and Lime.
        </p>
      </main>

      <TabBar />

      <Sheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete all on-device data?"
      >
        <div className="flex flex-col gap-4">
          <p className="text-base text-ink">
            This removes your timetable, home area, preferences and alert history from this phone.
            It can’t be undone. You’ll go back to set-up.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-12 rounded-xl border border-line bg-surface px-3 text-base font-semibold text-ink hover:bg-canvas"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false)
                deleteAllData()
              }}
              className="min-h-12 rounded-xl bg-amber-text px-3 text-base font-semibold text-white hover:bg-ink"
            >
              Delete everything
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
