import { BellOff, CircleCheck, Clock, Navigation } from 'lucide-react'
import { AlertFeedbackBanner } from '../components/AlertFeedbackBanner'
import { ShiftMark } from '../components/ShiftMark'
import { useShift } from '../context/useShift'
import { ALERT_ACTIONS, addMinutes, type AlertActionId } from '../data/alertActions'
import { onTimePlanBCount } from '../data/planB'
import { SCENARIOS } from '../data/scenarios'

/** Confirmation copy for actions that keep the student on the lock screen. */
function confirmationFor(action: AlertActionId, time: string) {
  switch (action) {
    case 'snooze':
      return { icon: Clock, text: `Snoozed — we’ll alert you at ${addMinutes(time, 5)}` }
    case 'not-today':
      return { icon: BellOff, text: 'Okay — no more alerts this morning' }
    case 'already-left':
      return {
        icon: CircleCheck,
        text: 'Got it — have a good journey. We’ll stay quiet unless something changes.',
      }
    default:
      return null
  }
}

function NotificationHeader() {
  return (
    <span className="flex items-center gap-2 text-sm font-semibold text-mint">
      <ShiftMark size={22} className="rounded-md" />
      SHIFT
      <span className="ml-auto font-medium text-white/80">now</span>
    </span>
  )
}

export function LockScreen() {
  const {
    clock,
    feed,
    activeScenario,
    preferences,
    alertResponse,
    activeJourney,
    navigate,
    respondToAlert,
  } = useShift()
  const scenario = SCENARIOS[activeScenario]
  const notification = scenario.notification
  const response = alertResponse?.scenario === activeScenario ? alertResponse : null
  const confirmation = response ? confirmationFor(response.action, response.time) : null

  const rawSuggestion = notification?.suggestion
  const suggestion =
    typeof rawSuggestion === 'function'
      ? rawSuggestion({ onTimePlanB: onTimePlanBCount(preferences) })
      : rawSuggestion

  const [primary, ...secondary] = notification?.actions ?? []

  return (
    <div className="on-dark flex min-h-full flex-col bg-pine pt-[var(--safe-top)] pb-[var(--safe-bottom)] text-white">
      <div className="px-6 pt-6 text-center">
        <p className="text-lg font-semibold text-mint">{clock.date}</p>
        <p className="mt-1 text-[84px] leading-none font-bold tracking-tight tabular-nums">
          {clock.time}
        </p>
      </div>

      <div className="mt-10 flex flex-1 flex-col gap-3 px-3">
        {confirmation ? (
          <div
            role="status"
            className="rounded-[22px] border border-white/15 bg-white/12 p-4 backdrop-blur-xl"
          >
            <NotificationHeader />
            <p className="mt-2 flex items-start gap-2 text-base font-bold">
              <confirmation.icon className="mt-0.5 size-5 shrink-0 text-mint" aria-hidden="true" />
              {confirmation.text}
            </p>
          </div>
        ) : response && activeJourney ? (
          <button
            type="button"
            onClick={() => navigate('home')}
            className="rounded-[22px] border border-white/15 bg-white/12 p-4 text-left backdrop-blur-xl"
          >
            <NotificationHeader />
            <span className="mt-2 flex items-center gap-2 text-base font-bold">
              <Navigation className="size-5 text-mint" aria-hidden="true" />
              Journey started · ETA {activeJourney.eta}
            </span>
          </button>
        ) : notification && primary ? (
          <article
            aria-label="Shift notification"
            className="rounded-[22px] border border-white/15 bg-white/12 p-4 backdrop-blur-xl"
          >
            <NotificationHeader />
            <h2 data-annotate="alert-reason" className="mt-2 text-base font-bold">{notification.reason}</h2>
            <p className="mt-0.5 text-base text-white/90">{suggestion}</p>
            <p data-annotate="alert-freshness" className="mt-2 text-sm font-medium text-mint">
              {feed.status === 'live' ? `Live · ${feed.label.toLowerCase()}` : feed.label}
            </p>
            <div data-annotate="alert-actions" className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => respondToAlert(primary)}
                className="min-h-11 rounded-xl bg-mint px-3 text-base font-semibold text-forest hover:bg-white"
              >
                {ALERT_ACTIONS[primary].label}
              </button>
              {secondary.length > 0 && (
                <div className={`grid gap-2 ${secondary.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {secondary.map((action) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => respondToAlert(action)}
                      className="min-h-11 rounded-xl bg-white/15 px-3 text-base font-semibold text-white hover:bg-white/25"
                    >
                      {ALERT_ACTIONS[action].label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </article>
        ) : (
          <p className="mt-6 text-center text-base text-white/80">No new notifications</p>
        )}

        {response && <AlertFeedbackBanner />}
      </div>

      <div className="flex justify-center px-6 pb-4">
        <button
          type="button"
          onClick={() => navigate(activeScenario === 'first-run' ? 'onboarding' : 'home')}
          className="min-h-11 rounded-full px-5 text-base font-semibold text-white/85 hover:text-white"
        >
          Open Shift
        </button>
      </div>
    </div>
  )
}
