import { Download, FileJson, Play, RotateCcw, Save, Square, SquareCheck, Trash } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { ShiftContextValue } from '../context/shiftState'
import { useShift } from '../context/useShift'
import {
  SETUP_TARGET_SECONDS,
  STUDY_TASKS,
  SUS_ITEMS,
  SUS_SCALE_LABELS,
  TASK_IDS,
  summarise,
  susScore,
  toCsv,
  toJson,
  type SusAnswer,
  type TaskId,
  type TaskResult,
  type TaskStatus,
} from '../data/usabilityStudy'
import { studyStore, useUsabilityStudy } from '../hooks/useUsabilityStudy'
import { StatusBadge, type StatusTone } from './ui/StatusBadge'
import { SwitchRow } from './ui/SwitchRow'

const SUS_VALUES: SusAnswer[] = [1, 2, 3, 4, 5]

const STATUS_BADGE: Record<TaskStatus, { tone: StatusTone; label: string }> = {
  'not-started': { tone: 'neutral', label: 'Not started' },
  running: { tone: 'neutral', label: 'Running' },
  completed: { tone: 'ok', label: 'Completed' },
  'not-completed': { tone: 'warn', label: 'Not completed' },
}

/** Whether the app state shows the task's goal has been reached. */
function goalReached(task: TaskId, s: ShiftContextValue): boolean {
  switch (task) {
    case 1:
      return s.activeScenario === 'first-run' && s.currentScreen === 'home'
    case 2:
      return s.alertResponse?.scenario === 'normal-leave'
    case 3:
      return s.alertResponse?.scenario === 'train-cancelled' && s.alertResponse.action === 'book-lime'
    case 4:
      return s.preferences.nudgeBudget === 1 && s.currentScreen === 'control'
  }
}

/**
 * Counts taps on the phone screen and completes the running task when its goal
 * is reached. The goal must first be seen as not reached, so a leftover state
 * from an earlier run never completes a task the instant it starts.
 */
function useTaskTracking(shift: ShiftContextValue, active: TaskId | null) {
  useEffect(() => {
    if (active === null) return
    const onClick = (e: MouseEvent) => {
      const target = e.target
      if (!(target instanceof Element) || !target.closest('[data-study-surface]')) return
      studyStore.recordTap(target.closest('[data-study-error]') !== null)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [active])

  const armed = useRef<{ task: TaskId | null; armed: boolean }>({ task: null, armed: false })
  const reached = active !== null && goalReached(active, shift)

  useEffect(() => {
    if (active === null) {
      armed.current = { task: null, armed: false }
      return
    }
    if (armed.current.task !== active) armed.current = { task: active, armed: false }
    if (!reached) {
      armed.current.armed = true
    } else if (armed.current.armed) {
      studyStore.finishTask(active, 'completed')
    }
  }, [active, reached])
}

function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [running])
  return now
}

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function formatSeconds(s: number | null): string {
  return s === null ? '–' : `${s.toFixed(1)} s`
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function Card({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <h3 id={id} className="text-base font-bold text-ink">
          {title}
        </h3>
        {aside && <div className="ml-auto">{aside}</div>}
      </div>
      {children}
    </section>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-canvas px-2 py-2 text-center">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="text-base font-bold text-ink tabular-nums">{value}</dd>
    </div>
  )
}

interface TaskCardProps {
  id: TaskId
  result: TaskResult
  canStart: boolean
  now: number
  onStart: (id: TaskId) => void
}

function TaskCard({ id, result, canStart, now, onStart }: TaskCardProps) {
  const task = STUDY_TASKS[id]
  const noteId = useId()
  const running = result.status === 'running'
  const started = result.status !== 'not-started'
  const seconds = running
    ? Math.max(0, (now - (result.startedAt ?? now)) / 1000)
    : (result.durationSeconds ?? 0)
  const target = task.targetSeconds
  const overTarget = target !== undefined && seconds >= target
  const badge = STATUS_BADGE[result.status]

  return (
    <li
      className={`flex flex-col gap-3 rounded-2xl bg-surface p-4 ${
        running ? 'border-2 border-forest' : 'border border-line'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-ink-muted">Task {id}</span>
        <StatusBadge tone={badge.tone} label={badge.label} />
      </div>
      <h4 className="-mt-1 text-base font-bold text-ink">{task.title}</h4>
      <p className="border-l-4 border-mint pl-3 text-sm text-ink">“{task.script}”</p>
      <p className="text-sm text-ink-muted">
        <span className="font-semibold">Success:</span> {task.successCriteria}
      </p>

      {started && (
        <>
          <div className="flex items-baseline gap-2" aria-live="off">
            <span className="text-3xl font-bold text-ink tabular-nums">
              {running ? formatClock(seconds) : formatSeconds(result.durationSeconds)}
            </span>
            {target !== undefined && (
              <StatusBadge
                tone={overTarget ? 'warn' : 'ok'}
                label={overTarget ? `Over ${target} s target` : `Under ${target} s target`}
              />
            )}
          </div>
          <dl className="grid grid-cols-2 gap-2">
            <Metric label="Taps" value={String(result.tapCount)} />
            <Metric label="Wrong taps" value={String(result.wrongTaps)} />
          </dl>
        </>
      )}

      {running && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => studyStore.finishTask(id, 'completed')}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-forest px-3 text-sm font-semibold text-white hover:bg-forest-hover"
          >
            <SquareCheck className="size-4" aria-hidden="true" />
            Mark complete
          </button>
          <button
            type="button"
            onClick={() => studyStore.finishTask(id, 'not-completed')}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-amber-border bg-surface px-3 text-sm font-semibold text-amber-text hover:bg-amber-fill"
          >
            <Square className="size-4" aria-hidden="true" />
            End, not completed
          </button>
        </div>
      )}

      {started && (
        <>
          <SwitchRow
            label="Completed without help"
            description="Switch off if you prompted or helped"
            checked={result.completedWithoutHelp}
            onChange={(on) => studyStore.updateTask(id, { completedWithoutHelp: on })}
          />
          <div className="flex flex-col gap-1">
            <label htmlFor={noteId} className="text-sm font-semibold text-ink">
              Facilitator note (verbatim quotes)
            </label>
            <textarea
              id={noteId}
              rows={2}
              value={result.note}
              onChange={(e) => studyStore.updateTask(id, { note: e.target.value })}
              placeholder="“I wasn’t sure what Plan B meant…”"
              className="min-h-11 rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-muted"
            />
          </div>
        </>
      )}

      {!running && (
        <button
          type="button"
          onClick={() => onStart(id)}
          disabled={!canStart}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold disabled:opacity-50 ${
            started
              ? 'border border-line bg-surface text-ink hover:bg-canvas'
              : 'bg-forest text-white hover:bg-forest-hover'
          }`}
        >
          {started ? (
            <RotateCcw className="size-4" aria-hidden="true" />
          ) : (
            <Play className="size-4" aria-hidden="true" />
          )}
          {started ? `Run task ${id} again` : `Start task ${id}`}
        </button>
      )}
    </li>
  )
}

function SusQuestionnaire({ answers }: { answers: (SusAnswer | null)[] }) {
  const answered = answers.filter((a) => a !== null).length
  const complete = answered === SUS_ITEMS.length
  const score = complete ? susScore(answers as SusAnswer[]) : null

  return (
    <Card
      title="System Usability Scale"
      aside={
        <span className="text-sm font-semibold text-ink-muted tabular-nums">
          {answered} of {SUS_ITEMS.length}
        </span>
      }
    >
      <p className="text-sm text-ink-muted">
        Ask the participant to answer each statement about Shift, 1 = strongly disagree, 5 =
        strongly agree.
      </p>
      <ol className="flex flex-col gap-4">
        {SUS_ITEMS.map((item, i) => (
          <li key={item}>
            <fieldset>
              <legend className="text-base font-semibold text-ink">
                {i + 1}. {item}
              </legend>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {SUS_VALUES.map((v) => (
                  <label
                    key={v}
                    className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-base font-bold text-ink hover:bg-canvas has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest"
                  >
                    <input
                      type="radio"
                      name={`sus-${i}`}
                      value={v}
                      checked={answers[i] === v}
                      onChange={() => studyStore.setSusAnswer(i, v)}
                      aria-label={`${v}, ${SUS_SCALE_LABELS[v]}`}
                      className="sr-only"
                    />
                    {v}
                  </label>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-sm text-ink-muted" aria-hidden="true">
                <span>Strongly disagree</span>
                <span>Strongly agree</span>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <p
        role="status"
        className={`rounded-xl p-3 text-base font-bold ${complete ? 'bg-mint text-forest' : 'bg-canvas text-ink-muted'}`}
      >
        {score === null
          ? `Score appears when all ${SUS_ITEMS.length} items are answered`
          : `SUS score: ${score.toFixed(1)} / 100`}
      </p>
    </Card>
  )
}

function SummaryTile({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="flex flex-col rounded-xl border border-line bg-surface p-3">
      <dt className="text-sm font-semibold text-ink-muted">{label}</dt>
      <dd className="text-2xl leading-tight font-bold text-ink tabular-nums">{value}</dd>
      <dd className="text-sm text-ink-muted">{detail}</dd>
    </div>
  )
}

/** Facilitator panel for think-aloud usability sessions (Usability Test Mode). */
export function UsabilityTestPanel({ onAction }: { onAction?: () => void }) {
  const shift = useShift()
  const { triggerScenario, navigate, updatePreferences, resetAppState } = shift
  const { participants, draft } = useUsabilityStudy()
  const [message, setMessage] = useState<{ tone: StatusTone; text: string } | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const idInputId = useId()

  const active = draft.activeTask
  useTaskTracking(shift, active)
  const now = useNow(active !== null)

  const summary = summarise(participants)
  const trimmedId = draft.participantId.trim().toUpperCase()
  const duplicateId = participants.some((p) => p.participantId.toUpperCase() === trimmedId)
  const task4Done = draft.tasks[4].status === 'completed' || draft.tasks[4].status === 'not-completed'
  const susComplete = draft.sus.every((a) => a !== null)

  const startTask = (id: TaskId) => {
    setMessage(null)
    studyStore.startTask(id)
    switch (id) {
      case 1:
        triggerScenario('first-run')
        break
      case 2:
        triggerScenario('normal-leave')
        break
      case 3:
        triggerScenario('train-cancelled')
        break
      case 4:
        updatePreferences({ nudgeBudget: 2 })
        triggerScenario('rain-warning')
        navigate('rain-alert')
        break
    }
    onAction?.()
  }

  const save = () => {
    const result = studyStore.saveParticipant()
    if (result.ok) {
      resetAppState()
      setMessage({ tone: 'ok', text: `Saved ${result.savedId}. App reset for the next participant.` })
    } else {
      setMessage({ tone: 'warn', text: result.reason })
    }
  }

  const saveBlocker = !trimmedId
    ? 'Enter a participant ID.'
    : duplicateId
      ? `${trimmedId} is already saved.`
      : active !== null
        ? 'Finish the running task.'
        : !susComplete
          ? 'Complete the questionnaire after Task 4.'
          : null

  return (
    <div className="flex flex-col gap-4">
      <Card title="Participant">
        <div className="flex flex-col gap-1">
          <label htmlFor={idInputId} className="text-sm font-semibold text-ink">
            Participant ID
          </label>
          <input
            id={idInputId}
            value={draft.participantId}
            onChange={(e) => studyStore.setParticipantId(e.target.value)}
            placeholder="P1"
            autoComplete="off"
            spellCheck={false}
            disabled={active !== null}
            aria-describedby={duplicateId ? `${idInputId}-dup` : undefined}
            className="min-h-11 rounded-xl border border-line bg-surface px-3 text-base font-semibold text-ink uppercase placeholder:text-ink-muted disabled:opacity-60"
          />
          {duplicateId && (
            <p id={`${idInputId}-dup`} className="text-sm font-semibold text-amber-text">
              {trimmedId} is already saved. Use a new ID.
            </p>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          Taps on the phone screen are counted while a task runs. Read each task aloud, then start
          it.
        </p>
      </Card>

      <ol className="flex flex-col gap-3" aria-label="Study tasks">
        {TASK_IDS.map((id) => (
          <TaskCard
            key={id}
            id={id}
            result={draft.tasks[id]}
            canStart={active === null && trimmedId !== ''}
            now={now}
            onStart={startTask}
          />
        ))}
      </ol>

      {task4Done ? (
        <SusQuestionnaire answers={draft.sus} />
      ) : (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-3 text-sm text-ink-muted">
          The System Usability Scale questionnaire appears after Task 4.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={save}
          disabled={saveBlocker !== null}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-base font-semibold text-white hover:bg-forest-hover disabled:opacity-50"
        >
          <Save className="size-5" aria-hidden="true" />
          Save Participant & Reset
        </button>
        {saveBlocker && <p className="text-sm text-ink-muted">{saveBlocker}</p>}
        {message && (
          <p
            role="status"
            className={`rounded-xl p-3 text-sm font-semibold ${
              message.tone === 'warn'
                ? 'border border-amber-border bg-amber-fill text-amber-text'
                : 'bg-mint text-forest'
            }`}
          >
            {message.text}
          </p>
        )}
      </div>

      <Card title="Study Summary">
        <dl className="grid grid-cols-2 gap-2">
          <SummaryTile label="Participants" value={`n = ${summary.n}`} detail="Saved on this device" />
          <SummaryTile
            label="Task completion"
            value={summary.completionPct === null ? '–' : `${Math.round(summary.completionPct)}%`}
            detail={
              summary.unaidedPct === null
                ? 'No tasks yet'
                : `${Math.round(summary.unaidedPct)}% without help`
            }
          />
          <SummaryTile
            label="Mean set-up time"
            value={summary.meanSetupSeconds === null ? '–' : `${summary.meanSetupSeconds.toFixed(1)} s`}
            detail={
              summary.setupCompletedCount === 0
                ? `Target under ${SETUP_TARGET_SECONDS} s`
                : `${summary.setupUnderTargetCount} of ${summary.setupCompletedCount} under ${SETUP_TARGET_SECONDS} s`
            }
          />
          <SummaryTile
            label="Mean SUS"
            value={summary.meanSus === null ? '–' : summary.meanSus.toFixed(1)}
            detail={summary.sdSus === null ? 'SD needs 2+ participants' : `SD ${summary.sdSus.toFixed(1)}`}
          />
        </dl>
        {participants.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm" aria-label="Saved participants">
            {participants.map((p) => (
              <li key={p.participantId} className="flex gap-2 rounded-lg bg-canvas px-3 py-1.5">
                <span className="font-bold text-ink">{p.participantId}</span>
                <span className="text-ink-muted">
                  {p.tasks.filter((t) => t.status === 'completed').length}/{TASK_IDS.length} tasks
                </span>
                <span className="ml-auto font-semibold text-ink tabular-nums">
                  SUS {p.susScore.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={participants.length === 0}
            onClick={() =>
              download(`shift-usability-${today()}.csv`, `﻿${toCsv(participants)}`, 'text/csv;charset=utf-8')
            }
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-forest bg-surface px-3 text-sm font-semibold text-forest hover:bg-mint disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden="true" />
            Export All Results CSV
          </button>
          <button
            type="button"
            disabled={participants.length === 0}
            onClick={() =>
              download(`shift-usability-${today()}.json`, toJson(participants), 'application/json')
            }
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-forest bg-surface px-3 text-sm font-semibold text-forest hover:bg-mint disabled:opacity-50"
          >
            <FileJson className="size-4" aria-hidden="true" />
            Export JSON
          </button>
        </div>
        {confirmClear ? (
          <div role="alertdialog" aria-label="Clear saved study data" className="flex flex-col gap-2 rounded-xl border border-amber-border bg-amber-fill p-3">
            <p className="text-sm font-semibold text-amber-text">
              Delete all {participants.length} saved participants from this device? Export first:
              this can’t be undone.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-canvas"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  studyStore.clearSaved()
                  setConfirmClear(false)
                  setMessage({ tone: 'neutral', text: 'Saved study data cleared.' })
                }}
                className="min-h-11 rounded-xl bg-amber-text px-3 text-sm font-semibold text-white hover:bg-ink"
              >
                Delete data
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={participants.length === 0}
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-amber-border bg-surface px-3 text-sm font-semibold text-amber-text hover:bg-amber-fill disabled:opacity-50"
          >
            <Trash className="size-4" aria-hidden="true" />
            Clear Saved Study Data
          </button>
        )}
      </Card>
    </div>
  )
}
