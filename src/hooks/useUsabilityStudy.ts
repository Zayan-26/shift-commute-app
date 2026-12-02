import { useSyncExternalStore } from 'react'
import {
  EMPTY_TASK_RESULT,
  SUS_ITEMS,
  TASK_IDS,
  susScore,
  type ParticipantRecord,
  type SavedTaskResult,
  type SusAnswer,
  type TaskId,
  type TaskResult,
  type TaskStatus,
} from '../data/usabilityStudy'

const STORAGE_KEY = 'shift.usability-study.v1'

export interface StudyDraft {
  participantId: string
  tasks: Record<TaskId, TaskResult>
  activeTask: TaskId | null
  sus: (SusAnswer | null)[]
}

export interface StudyData {
  participants: ParticipantRecord[]
  draft: StudyDraft
}

function emptyTasks(): Record<TaskId, TaskResult> {
  return { 1: { ...EMPTY_TASK_RESULT }, 2: { ...EMPTY_TASK_RESULT }, 3: { ...EMPTY_TASK_RESULT }, 4: { ...EMPTY_TASK_RESULT } }
}

function emptyDraft(participantId = ''): StudyDraft {
  return {
    participantId,
    tasks: emptyTasks(),
    activeTask: null,
    sus: SUS_ITEMS.map(() => null),
  }
}

/** Suggests the next unused ID in the P1, P2, … sequence. */
export function nextParticipantId(participants: ParticipantRecord[]): string {
  const used = new Set(participants.map((p) => p.participantId.toUpperCase()))
  let i = 1
  while (used.has(`P${i}`)) i++
  return `P${i}`
}

// ---------- Loading saved data defensively ----------

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

const STATUSES: TaskStatus[] = ['not-started', 'running', 'completed', 'not-completed']

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function isTaskId(v: unknown): v is TaskId {
  return TASK_IDS.includes(v as TaskId)
}

function isSusAnswer(v: unknown): v is SusAnswer {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5
}

function parseTaskResult(v: unknown): TaskResult {
  if (!isRecord(v)) return { ...EMPTY_TASK_RESULT }
  return {
    status: STATUSES.includes(v.status as TaskStatus) ? (v.status as TaskStatus) : 'not-started',
    startedAt: typeof v.startedAt === 'number' ? v.startedAt : null,
    durationSeconds: typeof v.durationSeconds === 'number' ? v.durationSeconds : null,
    tapCount: num(v.tapCount, 0),
    wrongTaps: num(v.wrongTaps, 0),
    completedWithoutHelp: typeof v.completedWithoutHelp === 'boolean' ? v.completedWithoutHelp : true,
    note: typeof v.note === 'string' ? v.note : '',
  }
}

function parseParticipant(v: unknown): ParticipantRecord[] {
  if (!isRecord(v) || typeof v.participantId !== 'string' || !Array.isArray(v.tasks)) return []
  const sus = Array.isArray(v.susResponses) ? v.susResponses.filter(isSusAnswer) : []
  if (sus.length !== SUS_ITEMS.length) return []
  const tasks = v.tasks.flatMap((t): SavedTaskResult[] => {
    if (!isRecord(t) || !isTaskId(t.taskId)) return []
    const r = parseTaskResult(t)
    return [
      {
        taskId: t.taskId,
        status: r.status === 'running' ? 'not-completed' : r.status,
        durationSeconds: r.durationSeconds,
        tapCount: r.tapCount,
        wrongTaps: r.wrongTaps,
        completedWithoutHelp: r.completedWithoutHelp,
        note: r.note,
      },
    ]
  })
  return [
    {
      participantId: v.participantId,
      savedAt: typeof v.savedAt === 'string' ? v.savedAt : '',
      tasks,
      susResponses: sus,
      susScore: susScore(sus),
    },
  ]
}

function load(): StudyData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { participants: [], draft: emptyDraft('P1') }
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) throw new Error('bad shape')
    const participants = Array.isArray(parsed.participants)
      ? parsed.participants.flatMap(parseParticipant)
      : []
    const d = isRecord(parsed.draft) ? parsed.draft : {}
    const storedTasks = isRecord(d.tasks) ? d.tasks : {}
    const tasks = emptyTasks()
    for (const id of TASK_IDS) tasks[id] = parseTaskResult(storedTasks[id])
    const activeTask = isTaskId(d.activeTask) && tasks[d.activeTask].status === 'running' ? d.activeTask : null
    const storedSus = Array.isArray(d.sus) ? d.sus : []
    return {
      participants,
      draft: {
        participantId:
          typeof d.participantId === 'string' ? d.participantId : nextParticipantId(participants),
        tasks,
        activeTask,
        sus: SUS_ITEMS.map((_, i) => (isSusAnswer(storedSus[i]) ? storedSus[i] : null)),
      },
    }
  } catch {
    return { participants: [], draft: emptyDraft('P1') }
  }
}

// ---------- Store ----------

let data: StudyData = load()
const listeners = new Set<() => void>()

function update(fn: (prev: StudyData) => StudyData) {
  data = fn(data)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage unavailable: the study still runs in memory; export before closing.
  }
  listeners.forEach((l) => l())
}

function patchTask(prev: StudyData, id: TaskId, patch: Partial<TaskResult>): StudyData {
  return {
    ...prev,
    draft: {
      ...prev.draft,
      tasks: { ...prev.draft.tasks, [id]: { ...prev.draft.tasks[id], ...patch } },
    },
  }
}

export type SaveResult = { ok: true; savedId: string } | { ok: false; reason: string }

export const studyStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => data,

  setParticipantId(participantId: string) {
    update((prev) => ({ ...prev, draft: { ...prev.draft, participantId } }))
  },

  startTask(id: TaskId) {
    update((prev) => {
      if (prev.draft.activeTask !== null) return prev
      const next = patchTask(prev, id, {
        status: 'running',
        startedAt: Date.now(),
        durationSeconds: null,
        tapCount: 0,
        wrongTaps: 0,
        completedWithoutHelp: true,
      })
      return { ...next, draft: { ...next.draft, activeTask: id } }
    })
  },

  /** Counts a tap on the phone screen against the running task. */
  recordTap(wrong: boolean) {
    update((prev) => {
      const id = prev.draft.activeTask
      if (id === null) return prev
      const t = prev.draft.tasks[id]
      return patchTask(prev, id, {
        tapCount: t.tapCount + 1,
        wrongTaps: t.wrongTaps + (wrong ? 1 : 0),
      })
    })
  },

  finishTask(id: TaskId, status: 'completed' | 'not-completed') {
    update((prev) => {
      const t = prev.draft.tasks[id]
      if (t.status !== 'running') return prev
      const elapsed = t.startedAt === null ? null : (Date.now() - t.startedAt) / 1000
      const next = patchTask(prev, id, {
        status,
        startedAt: null,
        durationSeconds: elapsed === null ? null : Math.round(elapsed * 10) / 10,
        completedWithoutHelp: status === 'completed' ? t.completedWithoutHelp : false,
      })
      return { ...next, draft: { ...next.draft, activeTask: null } }
    })
  },

  updateTask(id: TaskId, patch: Pick<Partial<TaskResult>, 'completedWithoutHelp' | 'note'>) {
    update((prev) => patchTask(prev, id, patch))
  },

  setSusAnswer(index: number, answer: SusAnswer) {
    update((prev) => ({
      ...prev,
      draft: { ...prev.draft, sus: prev.draft.sus.map((a, i) => (i === index ? answer : a)) },
    }))
  },

  saveParticipant(): SaveResult {
    const { draft, participants } = data
    const id = draft.participantId.trim().toUpperCase()
    if (!id) return { ok: false, reason: 'Enter a participant ID first.' }
    if (participants.some((p) => p.participantId.toUpperCase() === id)) {
      return { ok: false, reason: `${id} is already saved. Use a new ID.` }
    }
    if (draft.activeTask !== null) return { ok: false, reason: 'Finish the running task first.' }
    const sus = draft.sus.filter(isSusAnswer)
    if (sus.length !== SUS_ITEMS.length) {
      return { ok: false, reason: 'Answer all 10 questionnaire items first.' }
    }
    const record: ParticipantRecord = {
      participantId: id,
      savedAt: new Date().toISOString(),
      tasks: TASK_IDS.map((taskId) => {
        const t = draft.tasks[taskId]
        return {
          taskId,
          status: t.status === 'running' ? 'not-completed' : t.status,
          durationSeconds: t.durationSeconds,
          tapCount: t.tapCount,
          wrongTaps: t.wrongTaps,
          completedWithoutHelp: t.status === 'completed' && t.completedWithoutHelp,
          note: t.note.trim(),
        }
      }),
      susResponses: sus,
      susScore: susScore(sus),
    }
    const saved = [...participants, record]
    update(() => ({ participants: saved, draft: emptyDraft(nextParticipantId(saved)) }))
    return { ok: true, savedId: id }
  },

  /** Discards the unsaved participant in progress. */
  discardDraft() {
    update((prev) => ({ ...prev, draft: emptyDraft(prev.draft.participantId) }))
  },

  clearSaved() {
    update((prev) => ({ participants: [], draft: { ...prev.draft } }))
  },
}

export function useUsabilityStudy(): StudyData {
  return useSyncExternalStore(studyStore.subscribe, studyStore.get, studyStore.get)
}
