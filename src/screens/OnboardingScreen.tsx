import { BellRing, BusFront, CalendarDays, ChevronLeft, CircleCheck, CloudSun, LocateFixed, MapPin, ShieldCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Segmented } from '../components/ui/Segmented'
import { SwitchRow } from '../components/ui/SwitchRow'
import { useShift } from '../context/useShift'
import { MODES, type TravelMode } from '../data/modes'

const STEPS = ['Timetable and home', 'Permissions', 'Nudge budget'] as const
const MODE_ORDER: TravelMode[] = ['walk', 'train', 'bus', 'lime', 'car']

export const PRIVACY_PROMISE =
  'Your location and timetable stay on your phone. You choose which alerts you get.'

/** Screen 4: three-step set-up designed to finish in under 90 seconds (NFR2). */
export function OnboardingScreen() {
  const { preferences, updatePreferences, navigate, canGoBack, goBack } = useShift()
  const [step, setStep] = useState(0)
  const [home, setHome] = useState(preferences.homeAddress)
  const [detected, setDetected] = useState(false)
  const homeId = useId()
  const topRef = useRef<HTMLDivElement>(null)

  // Scrolls only the phone screen back to the top on each new step, never the page around it.
  const firstStep = useRef(true)
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    topRef.current?.closest('[role="region"]')?.scrollTo({ top: 0 })
  }, [step])

  const back = () => (step > 0 ? setStep(step - 1) : goBack())

  const next = () => {
    if (step === 0) updatePreferences({ homeAddress: home.trim() || 'Selly Oak, B29' })
    if (step < STEPS.length - 1) setStep(step + 1)
    else navigate('home')
  }

  const allOn =
    preferences.timetableImported &&
    preferences.locationEnabled &&
    preferences.notificationsEnabled &&
    preferences.liveTransportEnabled &&
    preferences.weatherLimeEnabled

  return (
    <div
      ref={topRef}
      className="flex min-h-full flex-col bg-canvas pt-[var(--safe-top)] pb-[var(--safe-bottom)]"
    >
      <header className="flex items-center gap-1 px-2 pt-2">
        {step > 0 || canGoBack ? (
          <button
            type="button"
            onClick={back}
            className="inline-flex min-h-11 items-center gap-0.5 rounded-full pr-3 pl-1 text-base font-semibold text-forest hover:bg-mint"
          >
            <ChevronLeft className="size-6" aria-hidden="true" />
            Back
          </button>
        ) : (
          <span className="min-h-11 min-w-11" aria-hidden="true" />
        )}
        <span className="mr-3 ml-auto rounded-full bg-mint px-3 py-1 text-sm font-semibold text-forest">
          Set up · about 1 minute
        </span>
      </header>

      <div data-annotate="setup-progress" className="px-5 pt-2">
        <p className="text-base font-semibold text-ink-muted">
          Step {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>
        <div
          role="progressbar"
          aria-label="Set-up progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={`Step ${step + 1} of ${STEPS.length}`}
          className="mt-2 grid grid-cols-3 gap-1.5"
        >
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={`h-1.5 rounded-full ${i <= step ? 'bg-forest' : 'bg-line'}`}
            />
          ))}
        </div>
      </div>

      <main className="flex flex-1 flex-col gap-5 px-5 pt-5 pb-6">
        {step === 0 && (
          <>
            <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
              Let’s get you to campus on time
            </h1>

            <section data-annotate="setup-timetable" aria-labelledby="tt-heading" className="flex flex-col gap-2">
              <h2 id="tt-heading" className="text-lg font-bold text-ink">
                Your timetable
              </h2>
              {preferences.timetableImported ? (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-2xl bg-mint p-4 text-base font-semibold text-forest"
                >
                  <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  Imported {preferences.lectureCount} lectures · Next: Mon 09:00 Arts Building LR3
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => updatePreferences({ timetableImported: true, lectureCount: 14 })}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-forest px-4 py-2.5 text-base font-semibold text-white hover:bg-forest-hover"
                >
                  <CalendarDays className="size-5" aria-hidden="true" />
                  Connect University of Birmingham timetable
                </button>
              )}
            </section>

            <section data-annotate="setup-home" className="flex flex-col gap-2">
              <label htmlFor={homeId} className="text-lg font-bold text-ink">
                Home area
              </label>
              <div className="flex gap-2">
                <input
                  id={homeId}
                  value={home}
                  onChange={(e) => {
                    setHome(e.target.value)
                    setDetected(false)
                  }}
                  placeholder="Selly Oak, B29"
                  autoComplete="postal-code"
                  className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={() => {
                    setHome('Selly Oak, B29')
                    setDetected(true)
                  }}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-forest bg-surface px-3 text-base font-semibold text-forest hover:bg-mint"
                >
                  <LocateFixed className="size-5" aria-hidden="true" />
                  Detect
                </button>
              </div>
              {detected && (
                <p role="status" className="text-base font-semibold text-forest">
                  Found Selly Oak, B29. Only the area is saved, never your exact address.
                </p>
              )}
            </section>

            <section className="flex flex-col gap-2">
              <h2 id="usual-mode" className="text-lg font-bold text-ink">
                How do you usually get in?
              </h2>
              <Segmented
                label="Usual way in"
                columns={3}
                value={preferences.usualMode}
                onChange={(m) => updatePreferences({ usualMode: m })}
                options={MODE_ORDER.map((m) => ({ value: m, label: MODES[m].label }))}
              />
            </section>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
              What Shift uses, and why
            </h1>
            <p className="flex items-start gap-3 rounded-2xl border-2 border-forest bg-mint p-4 text-base font-semibold text-forest">
              <ShieldCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
              {PRIVACY_PROMISE}
            </p>
            <ul className="flex flex-col gap-2">
              <li>
                <SwitchRow
                  leading={<CalendarDays className="size-5 shrink-0 text-forest" aria-hidden="true" />}
                  label="University of Birmingham timetable"
                  description="To know when you need to be on campus"
                  checked={preferences.timetableImported}
                  onChange={(on) =>
                    updatePreferences({ timetableImported: on, lectureCount: on ? 14 : 0 })
                  }
                />
              </li>
              <li>
                <SwitchRow
                  leading={<MapPin className="size-5 shrink-0 text-forest" aria-hidden="true" />}
                  label="Phone GPS and activity"
                  description="To know where you’re starting from and stop nudging once you’ve left. Core alerts still work with postcode only."
                  checked={preferences.locationEnabled}
                  onChange={(on) => updatePreferences({ locationEnabled: on })}
                />
              </li>
              <li>
                <SwitchRow
                  leading={<BellRing className="size-5 shrink-0 text-forest" aria-hidden="true" />}
                  label="Notifications"
                  description={`To send at most ${preferences.nudgeBudget} actionable alerts a day on your lock screen`}
                  checked={preferences.notificationsEnabled}
                  onChange={(on) => updatePreferences({ notificationsEnabled: on })}
                />
              </li>
              <li>
                <SwitchRow
                  leading={<BusFront className="size-5 shrink-0 text-forest" aria-hidden="true" />}
                  label="TfWM live buses & National Rail"
                  description="To warn you about delays and cancellations before you leave"
                  checked={preferences.liveTransportEnabled}
                  onChange={(on) => updatePreferences({ liveTransportEnabled: on })}
                />
              </li>
              <li>
                <SwitchRow
                  leading={<CloudSun className="size-5 shrink-0 text-forest" aria-hidden="true" />}
                  label="Met Office weather & Lime e-bikes"
                  description="To spot rain windows and nearby e-bike availability"
                  checked={preferences.weatherLimeEnabled}
                  onChange={(on) => updatePreferences({ weatherLimeEnabled: on })}
                />
              </li>
            </ul>
            {!allOn && (
              <button
                type="button"
                onClick={() =>
                  updatePreferences({
                    timetableImported: true,
                    lectureCount: 14,
                    locationEnabled: true,
                    notificationsEnabled: true,
                    liveTransportEnabled: true,
                    weatherLimeEnabled: true,
                  })
                }
                className="min-h-11 self-start rounded-xl px-2 text-base font-semibold text-forest underline underline-offset-4"
              >
                Turn all on
              </button>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink">
              How many alerts a day, at most?
            </h1>
            <p className="text-base text-ink-muted">
              Shift stays silent when your usual journey is fine. You can change this any time in
              Control.
            </p>
            <Segmented
              label="Maximum alerts per day"
              value={preferences.nudgeBudget}
              onChange={(n) => updatePreferences({ nudgeBudget: n })}
              options={[0, 1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
            />
            <p className="text-base text-ink" aria-live="polite">
              {preferences.nudgeBudget === 0
                ? 'No alerts. You can still check Today whenever you like.'
                : `Up to ${preferences.nudgeBudget} ${
                    preferences.nudgeBudget === 1 ? 'alert' : 'alerts'
                  } a day, only when something changes.`}
            </p>
          </>
        )}

        <button
          type="button"
          onClick={next}
          disabled={step === 0 && !home.trim()}
          className="mt-auto min-h-12 rounded-2xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover disabled:opacity-50"
        >
          {step === STEPS.length - 1 ? 'Finish set-up' : 'Continue'}
        </button>
      </main>
    </div>
  )
}
