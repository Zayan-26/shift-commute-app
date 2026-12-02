/**
 * Think-aloud usability study protocol: tasks, the System Usability Scale,
 * summary statistics and export formats.
 */

export const TASK_IDS = [1, 2, 3, 4] as const
export type TaskId = (typeof TASK_IDS)[number]

export type TaskStatus = 'not-started' | 'running' | 'completed' | 'not-completed'

export interface StudyTask {
  id: TaskId
  title: string
  /** Read aloud to the participant at the start of the task. */
  script: string
  /** What counts as success, shown to the facilitator. */
  successCriteria: string
  /** Time target in seconds, if the protocol sets one. */
  targetSeconds?: number
}

/** NFR2: a new student finishes set-up in under 90 seconds. */
export const SETUP_TARGET_SECONDS = 90

export const STUDY_TASKS: Record<TaskId, StudyTask> = {
  1: {
    id: 1,
    title: 'Set up Shift',
    script:
      'You’ve just installed Shift. Set it up so it can help you get to your 09:00 lecture. Please think aloud as you go.',
    successCriteria: 'Finishes all three set-up steps and reaches Today.',
    targetSeconds: SETUP_TARGET_SECONDS,
  },
  2: {
    id: 2,
    title: 'Act on the “Leave now” alert',
    script:
      'Your phone has just buzzed with a Shift alert. Do whatever you would normally do with it.',
    successCriteria: 'Taps any action button on the lock-screen alert.',
  },
  3: {
    id: 3,
    title: 'Train cancelled → Plan B → Book Lime',
    script:
      'Your train has been cancelled and your lecture starts at 09:00. Use Shift to find a way that still gets you there on time, and book it.',
    successCriteria:
      'Opens Plan B and books the Lime e-bike. Tapping the late 09:01 train is logged as an error.',
  },
  4: {
    id: 4,
    title: 'Rain alert & nudge budget',
    script:
      'Here’s a rain alert. Have a look at it. Then, imagine you only want one alert a day from Shift. Change that.',
    successCriteria: 'Sets the nudge budget to 1 a day in Control.',
  },
}

export interface TaskResult {
  status: TaskStatus
  /** Epoch milliseconds while running; kept so a page refresh doesn’t lose the timer. */
  startedAt: number | null
  durationSeconds: number | null
  tapCount: number
  wrongTaps: number
  completedWithoutHelp: boolean
  note: string
}

export const EMPTY_TASK_RESULT: TaskResult = {
  status: 'not-started',
  startedAt: null,
  durationSeconds: null,
  tapCount: 0,
  wrongTaps: 0,
  completedWithoutHelp: true,
  note: '',
}

/** Brooke (1996) System Usability Scale, standard wording. */
export const SUS_ITEMS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
] as const

export type SusAnswer = 1 | 2 | 3 | 4 | 5

export const SUS_SCALE_LABELS: Record<SusAnswer, string> = {
  1: 'Strongly disagree',
  2: 'Disagree',
  3: 'Neutral',
  4: 'Agree',
  5: 'Strongly agree',
}

/**
 * SUS score out of 100: ((odd − 1) + (5 − even)) × 2.5.
 * Items are 1-indexed, so array index 0 is item 1 (odd).
 */
export function susScore(answers: readonly SusAnswer[]): number {
  if (answers.length !== SUS_ITEMS.length) {
    throw new Error(`SUS needs ${SUS_ITEMS.length} answers, got ${answers.length}`)
  }
  let sum = 0
  answers.forEach((a, i) => {
    sum += i % 2 === 0 ? a - 1 : 5 - a
  })
  return sum * 2.5
}

export interface SavedTaskResult {
  taskId: TaskId
  status: Exclude<TaskStatus, 'running'>
  durationSeconds: number | null
  tapCount: number
  wrongTaps: number
  completedWithoutHelp: boolean
  note: string
}

export interface ParticipantRecord {
  participantId: string
  savedAt: string
  tasks: SavedTaskResult[]
  susResponses: SusAnswer[]
  susScore: number
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}

/** Sample standard deviation (n − 1); null below two values. */
function sampleSd(values: number[]): number | null {
  const m = mean(values)
  if (m === null || values.length < 2) return null
  const ss = values.reduce((acc, v) => acc + (v - m) ** 2, 0)
  return Math.sqrt(ss / (values.length - 1))
}

export interface StudySummary {
  n: number
  /** Completed tasks over all task slots (n × 4), as a percentage. */
  completionPct: number | null
  /** Tasks completed without facilitator help, as a percentage of all task slots. */
  unaidedPct: number | null
  meanSetupSeconds: number | null
  setupCompletedCount: number
  setupUnderTargetCount: number
  meanSus: number | null
  sdSus: number | null
}

export function summarise(participants: ParticipantRecord[]): StudySummary {
  const n = participants.length
  const slots = n * TASK_IDS.length
  const all = participants.flatMap((p) => p.tasks)
  const completed = all.filter((t) => t.status === 'completed')
  const unaided = completed.filter((t) => t.completedWithoutHelp)

  const setupTimes = participants
    .map((p) => p.tasks.find((t) => t.taskId === 1))
    .filter((t): t is SavedTaskResult => t?.status === 'completed' && t.durationSeconds !== null)
    .map((t) => t.durationSeconds as number)

  const sus = participants.map((p) => p.susScore)

  return {
    n,
    completionPct: slots ? (completed.length / slots) * 100 : null,
    unaidedPct: slots ? (unaided.length / slots) * 100 : null,
    meanSetupSeconds: mean(setupTimes),
    setupCompletedCount: setupTimes.length,
    setupUnderTargetCount: setupTimes.filter((s) => s < SETUP_TARGET_SECONDS).length,
    meanSus: mean(sus),
    sdSus: sampleSd(sus),
  }
}

/** Quotes a CSV cell and neutralises spreadsheet formulas in free text. */
function csvCell(value: string | number | boolean | null): string {
  if (value === null) return ''
  if (typeof value !== 'string') return String(value)
  let s = value
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** One row per participant, with every task and SUS item as columns. */
export function toCsv(participants: ParticipantRecord[]): string {
  const header = ['participant_id', 'saved_at']
  for (const id of TASK_IDS) {
    header.push(
      `task${id}_status`,
      `task${id}_duration_seconds`,
      `task${id}_tap_count`,
      `task${id}_wrong_taps`,
      `task${id}_completed_without_help`,
      `task${id}_note`,
    )
  }
  SUS_ITEMS.forEach((_, i) => header.push(`sus_q${i + 1}`))
  header.push('sus_score')

  const rows = participants.map((p) => {
    const row: (string | number | boolean | null)[] = [p.participantId, p.savedAt]
    for (const id of TASK_IDS) {
      const t = p.tasks.find((x) => x.taskId === id)
      row.push(
        t?.status ?? 'not-started',
        t?.durationSeconds ?? null,
        t?.tapCount ?? 0,
        t?.wrongTaps ?? 0,
        t ? t.status === 'completed' && t.completedWithoutHelp : false,
        t?.note ?? '',
      )
    }
    row.push(...p.susResponses, p.susScore)
    return row.map(csvCell).join(',')
  })

  return [header.join(','), ...rows].join('\r\n') + '\r\n'
}

export function toJson(participants: ParticipantRecord[]): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      protocol: {
        tasks: TASK_IDS.map((id) => ({
          id,
          title: STUDY_TASKS[id].title,
          successCriteria: STUDY_TASKS[id].successCriteria,
          targetSeconds: STUDY_TASKS[id].targetSeconds ?? null,
        })),
        sus: { items: SUS_ITEMS, scoring: '((odd - 1) + (5 - even)) * 2.5' },
      },
      summary: summarise(participants),
      participants,
    },
    null,
    2,
  )
}
