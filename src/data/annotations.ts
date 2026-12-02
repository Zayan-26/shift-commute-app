import type { ScreenId } from './screens'

/**
 * Design rationale for every screen, written as Finding → Design choice → Principle.
 * Each annotation is pinned to the element tagged `data-annotate="<target>"`.
 */
export interface Annotation {
  /** Matches a `data-annotate` attribute on the screen. */
  target: string
  /** What the research showed, with evidence and verbatim quotes. */
  finding: string
  /** What Shift does about it. */
  designChoice: string
  /** The HCI principle or requirement the choice satisfies. */
  principle: string
}

// ---------- Principles ----------

export const NIELSEN_1 = 'Nielsen #1 Visibility of system status'
export const NIELSEN_3 = 'Nielsen #3 User control and freedom'
export const NIELSEN_9 = 'Nielsen #9 Help users recognise, diagnose and recover from errors'
export const NORMAN_VISIBILITY = 'Norman: Visibility'
export const NORMAN_CONSISTENCY = 'Norman: Consistency'
export const HABIT_DISCONTINUITY = 'Verplanken: Habit Discontinuity'
export const WCAG = 'WCAG 2.2 AA'

/** Project requirements as named in the report. Keep in step with the requirements table. */
export const REQUIREMENTS = {
  FR1: 'FR1 Proactive lock-screen alerts',
  FR2: 'FR2 One-tap actions on every alert',
  FR3: 'FR3 Reason before suggestion',
  FR4: 'FR4 Options ranked by arrival time',
  FR5: 'FR5 Plan B when a journey fails',
  FR6: 'FR6 Rain-aware leave times',
  FR7: 'FR7 User-set nudge budget and quiet hours',
  FR8: 'FR8 “Why did I get this?” transparency',
  NFR1: 'NFR1 Live data freshness shown',
  NFR2: 'NFR2 Set-up in under 90 seconds',
  NFR3: 'NFR3 Plain language and consistent terms',
  NFR4: 'NFR4 WCAG 2.2 AA accessibility',
  NFR5: 'NFR5 Privacy: on-device data, postcode-only mode',
  NFR6: 'NFR6 Graceful fallback when data is missing',
} as const

const R = REQUIREMENTS
const join = (...parts: string[]) => parts.join(' · ')

// ---------- Evidence ----------

const SURVEY = 'Survey (n=25)'

export const QUOTES = {
  p1Driving: '“Driving’s easy. It’s the parking that’s the pain.” (P1)',
  p2Wrong: '“Weather alerts are always wrong.” (P2)',
  p2NineOClock:
    '“If it’s properly raining when I walk out, I just don’t go to my nine o’clock.” (P2)',
  p3Green: '“Green is nice, but I’m not going to be late for it.” (P3)',
  p4Platform: '“I only find out it’s cancelled when I’m standing on the platform.” (P4)',
  p4OneMessage: 'P4 wants “one message, not five.”',
} as const

const Q = QUOTES

export const ANNOTATIONS: Record<ScreenId, Annotation[]> = {
  'lock-screen': [
    {
      target: 'alert-reason',
      finding: `${SURVEY}: 60% read notifications without opening the app. ${Q.p4Platform}`,
      designChoice:
        'Shift starts on the lock screen and states the cause first (“Leave by 08:31 for your 09:00”), so the student knows before they leave.',
      principle: join(NIELSEN_1, R.FR1, R.FR3),
    },
    {
      target: 'alert-actions',
      finding: `${SURVEY}: 64% don’t decide how to travel; they “just go the same way”.`,
      designChoice:
        'Every alert carries one-tap actions, including Already left and Not today, so acting is quicker than ignoring it and the student can always back out.',
      principle: join(NIELSEN_3, R.FR2),
    },
    {
      target: 'alert-freshness',
      finding: `${Q.p2Wrong} Paper test (n=5): 4 of 5 found maps on the lock screen unreadable.`,
      designChoice:
        'A live timestamp replaces any map: “Live · updated 1 min ago” shows the alert is current without crowding the notification.',
      principle: join(NIELSEN_1, R.NFR1),
    },
  ],
  'plan-b': [
    {
      target: 'planb-reason',
      finding: Q.p4Platform,
      designChoice:
        'The amber header names the failure (“Your 08:41 train is cancelled”), its live National Rail source and the knock-on effect before any options.',
      principle: join(NIELSEN_9, R.FR5, R.FR3),
    },
    {
      target: 'planb-ranked',
      finding: `${SURVEY}: journey time ranked 1st of 8, environment 8th of 8. ${Q.p3Green}`,
      designChoice:
        'Options are ranked strictly by arrival time. Lime is recommended because it is fastest on time; CO₂ is a quiet detail, never the headline.',
      principle: join(NORMAN_CONSISTENCY, R.FR4),
    },
    {
      target: 'planb-late',
      finding: `${SURVEY}: journey time ranked 1st of 8, so lateness is the deciding fact and must be readable by everyone, including colour-blind students.`,
      designChoice:
        'The late 09:01 train stays visible for honesty but is labelled “10 min late” with an icon, and has no action button.',
      principle: join(WCAG, '1.4.1 Use of colour', R.NFR4),
    },
  ],
  'rain-alert': [
    {
      target: 'rain-source',
      finding: Q.p2Wrong,
      designChoice:
        'Shows the probability, the exact time and the source (“80% chance of rain at 08:50 · Met Office”), so students can judge the forecast themselves.',
      principle: join(NIELSEN_1, R.NFR1),
    },
    {
      target: 'rain-timing',
      finding: `${SURVEY}: 64% want rain alerts. ${Q.p2NineOClock}`,
      designChoice:
        'Changes when to walk, not whether: leave 6 minutes earlier and arrive dry, with the train as the equal alternative.',
      principle: join(R.FR6, R.FR3),
    },
    {
      target: 'rain-actions',
      finding: Q.p4OneMessage,
      designChoice:
        'One alert, two clear choices: Remind me at 08:25, or Not today to silence weather alerts for the morning.',
      principle: join(NIELSEN_3, R.FR2, R.FR7),
    },
  ],
  onboarding: [
    {
      target: 'setup-progress',
      finding:
        'Set-up is the first impression; a long form before any value risks students giving up.',
      designChoice:
        'Three short steps with a visible progress bar and “about 1 minute” promise, timed against a 90-second target in testing.',
      principle: join(NIELSEN_1, R.NFR2),
    },
    {
      target: 'setup-timetable',
      finding: `${SURVEY}: 64% “just go the same way”, so alerts must know when the first lecture is without being told each day.`,
      designChoice:
        'One tap imports the University of Birmingham timetable, so every alert is keyed to the next lecture.',
      principle: join(R.FR1, NORMAN_VISIBILITY),
    },
    {
      target: 'setup-home',
      finding:
        'Location is sensitive; set-up must still work if the student declines GPS.',
      designChoice:
        'Only the home area is saved (“Selly Oak, B29”), never an exact address. Core alerts work from the postcode alone.',
      principle: join(R.NFR5, NIELSEN_3),
    },
  ],
  control: [
    {
      target: 'control-budget',
      finding: Q.p4OneMessage,
      designChoice:
        'A nudge budget of 0–3 alerts a day (default 2), with a live “1 of 2 used today” counter and quiet hours.',
      principle: join(NIELSEN_3, R.FR7),
    },
    {
      target: 'control-log',
      finding: Q.p2Wrong,
      designChoice:
        'The transparency log shows the exact rule and data sources behind every recent alert, so mistrust can be checked rather than assumed.',
      principle: join(NORMAN_VISIBILITY, R.FR8),
    },
    {
      target: 'control-privacy',
      finding:
        'Students are asked for timetable, GPS and live data at once; each must be optional and reversible.',
      designChoice:
        'Turning GPS off switches to postcode-only mode; one button deletes all on-device data after a confirmation.',
      principle: join(R.NFR5, NIELSEN_3),
    },
  ],
  home: [
    {
      target: 'today-strip',
      finding: `${SURVEY}: 64% want rain alerts.`,
      designChoice:
        'The top strip always shows the rain window, temperature and whether live travel data is working.',
      principle: join(NIELSEN_1, R.NFR1),
    },
    {
      target: 'today-headline',
      finding: `${SURVEY}: 64% “just go the same way” and 60% read notifications without opening the app.`,
      designChoice:
        'Today is for checking, not nagging: one leave-by headline for the next lecture, and Shift stays silent when nothing has changed.',
      principle: join(NORMAN_VISIBILITY, R.FR7),
    },
    {
      target: 'today-ways',
      finding: `${SURVEY}: journey time ranked 1st, environment 8th of 8. ${Q.p1Driving}`,
      designChoice:
        'Ways in use the same order and badges as every alert. Compare lists time, cost and reliability first, and CO₂ in the last column.',
      principle: join(NORMAN_CONSISTENCY, R.FR4),
    },
  ],
  'fresh-start': [
    {
      target: 'fresh-pill',
      finding: `${SURVEY}: 64% “just go the same way”. Habits are hardest to shift when nothing around them changes.`,
      designChoice:
        'Moving home triggers a one-off “New home spotted” offer, at the moment old routines are already broken.',
      principle: HABIT_DISCONTINUITY,
    },
    {
      target: 'fresh-routes',
      finding: `${Q.p3Green} ${Q.p1Driving}`,
      designChoice:
        'Each trial route leads with time, cost and how often it got the student in on time, not with green credentials.',
      principle: join(HABIT_DISCONTINUITY, R.FR4),
    },
    {
      target: 'fresh-actions',
      finding:
        'Concept and paper tests rejected points and streaks as “felt like homework”.',
      designChoice:
        'A two-week trial with a clear end and a Maybe later option. No points, streaks or leaderboards.',
      principle: join(NIELSEN_3, 'Spec: no points, streaks or leaderboards'),
    },
  ],
  recap: [
    {
      target: 'recap-headline',
      finding: `${SURVEY}: journey time ranked 1st of 8. ${Q.p3Green}`,
      designChoice:
        'The recap leads with reliability (“On time for 9 of 10 lectures”), then time and money saved. CO₂ is a small note.',
      principle: join(R.FR4, NORMAN_CONSISTENCY),
    },
    {
      target: 'recap-chart',
      finding:
        'Concept and paper tests rejected points and leaderboards (“felt like homework”).',
      designChoice:
        'A plain count of journeys by way, with the number and name printed on every bar, so it never relies on colour or bar length.',
      principle: join(WCAG, '1.4.1 Use of colour', R.NFR4),
    },
    {
      target: 'recap-learning',
      finding: `${SURVEY}: 64% “just go the same way”.`,
      designChoice:
        'Shift suggests a new default from the student’s own week (“Walking got you in on time every day”) and lets them keep the old one.',
      principle: join(NIELSEN_3, HABIT_DISCONTINUITY),
    },
  ],
  'live-journey': [
    {
      target: 'placeholder-title',
      finding: Q.p4Platform,
      designChoice:
        'Once the student sets off, Shift keeps the live ETA in view and warns them on the way if the journey changes.',
      principle: join(NIELSEN_1, R.NFR1),
    },
    {
      target: 'placeholder-planned',
      finding:
        'Design spec: one word for travel, used the same way on every screen, with no technical terms.',
      designChoice: 'Always “journey”, never technical terms such as feed or data source names.',
      principle: join(NORMAN_CONSISTENCY, R.NFR3),
    },
    {
      target: 'placeholder-next',
      finding: Q.p4OneMessage,
      designChoice: 'An explicit “I have arrived” ends the journey so no further alerts follow.',
      principle: join(NIELSEN_3, R.FR7),
    },
  ],
  arrived: [
    {
      target: 'placeholder-title',
      finding:
        'Concept and paper tests rejected rewards and streaks as “felt like homework”.',
      designChoice: 'A calm confirmation of arrival at Arts Building, LR3, with no badges or rewards.',
      principle: 'Spec: no points, streaks or leaderboards',
    },
    {
      target: 'placeholder-planned',
      finding: `${SURVEY}: journey time ranked 1st of 8.`,
      designChoice: 'Arrival time is shown against the lecture start, the measure students care about most.',
      principle: join(NIELSEN_1, R.FR4),
    },
    {
      target: 'placeholder-next',
      finding: 'Students should never be stuck at the end of a flow.',
      designChoice: 'Done returns to Today and clears the active journey.',
      principle: NIELSEN_3,
    },
  ],
}
