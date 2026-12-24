// The day's history of jobs, for a retro: pure functions, no engine calls.

import type { GlanceCheck, GlanceChecklist, GlanceFile, GlanceHistoryEntry, GlanceOutcome, GlanceTask, GlanceTaskSize } from '../types'
import { currentLang, tr } from './words'

export const HISTORY_PREFIX = 'history:'
export const HISTORY_DAYS = 30
/** How much each step size counts toward progress and pace. */
export const SIZE_WEIGHT: Record<GlanceTaskSize, number> = { S: 1, M: 2, L: 3 }
// The project's pace is trusted once its finished jobs hold this many size units: about three medium steps.
const MIN_PACE_UNITS = 6
const DAY_MS = 24 * 60 * 60 * 1000

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** A moment's local day, YYYY-MM-DD: the store key's suffix. */
export function dayKey(at: number): string {
  const date = new Date(at)

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** A moment's local time of day, HH:MM. */
export function clockTime(at: number): string {
  const date = new Date(at)

  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** The day a /glanceflow history argument names: today, yesterday, or YYYY-MM-DD. Null when it names none. */
export function dayFromArgument(argument: string, now: number): string | null {
  const word = argument.trim().toLowerCase()
  if (word === '' || word === 'today' || word === 'heute') return dayKey(now)
  if (word === 'yesterday' || word === 'gestern') return dayKey(now - DAY_MS)

  return /^\d{4}-\d{2}-\d{2}$/.test(word) ? word : null
}

const OUTCOME: Record<GlanceChecklist['phase'], GlanceOutcome> = {
  working: 'working',
  needsYou: 'waiting',
  stuck: 'stuck',
  stopped: 'stopped',
  background: 'background',
  done: 'done',
}

/** "Added contact.html · changed styles.css and app.js": file names only, with the folder where two share a name. */
export function filesNote(files: readonly GlanceFile[], most = 4): string {
  const base = (path: string) => path.split(/[\\/]/).pop() ?? path
  const counts = new Map<string, number>()
  for (const one of files) counts.set(base(one.path), (counts.get(base(one.path)) ?? 0) + 1)
  const label = (path: string) => ((counts.get(base(path)) ?? 0) > 1 ? path.split(/[\\/]/).slice(-2).join('/') : base(path))
  const group = (isAdded: boolean, names: string[]) => {
    if (names.length === 0) return null
    const shown = names.slice(0, most)
    const more = names.length - shown.length
    const last = more > 0 ? tr('{0} more', more) : shown.pop()!
    const all = shown.length > 0 ? tr('{0} and {1}', shown.join(', '), last) : last
    return isAdded ? tr('added {0}', all) : tr('changed {0}', all)
  }
  const text = [
    group(true, files.filter(one => one.isNew).map(one => label(one.path))),
    group(false, files.filter(one => !one.isNew).map(one => label(one.path))),
  ]
    .filter(Boolean)
    .join(' · ')

  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** A History entry's files, as a step's are kept. */
export function entryFiles(entry: GlanceHistoryEntry): GlanceFile[] {
  return [...(entry.filesAdded ?? []).map(path => ({ path, isNew: true })), ...(entry.filesChanged ?? []).map(path => ({ path, isNew: false }))]
}

/** The job's check: the worst of its steps' (failed, then unchecked, then passed); null when no step changed code. */
export function jobCheck(tasks: readonly GlanceTask[]): GlanceCheck | null {
  const checks = tasks.map(one => one.check)
  return (['failed', 'unchecked', 'passed'] as const).find(check => checks.includes(check)) ?? null
}

export const CHECK_WORDS: Record<GlanceCheck, string> = { passed: 'tested', failed: 'tests failed', unchecked: 'not tested' }

/** One job as the history keeps it; `costUsd` is what it cost, where the host keeps a ledger. */
export function entryFromChecklist(list: GlanceChecklist, project: string, costUsd: number | null = null): GlanceHistoryEntry {
  const files = list.tasks.flatMap(one => one.files ?? [])
  const added = [...new Set(files.filter(one => one.isNew).map(one => one.path))]
  const tokens = list.tasks.reduce((sum, one) => sum + one.tokens, list.extraTokens)
  const cached = list.tasks.reduce((sum, one) => sum + one.cachedTokens, list.extraCachedTokens)
  const timed = list.hasPlan
    ? list.tasks.filter(one => one.status === 'done' && one.startedAt !== null && one.finishedAt !== null && one.finishedAt > one.startedAt)
    : []

  return {
    jobId: list.jobId,
    project,
    startedAt: list.startedAt,
    finishedAt: list.finishedAt,
    title: list.title,
    // A job that finished with a question for the person is still a finished job.
    outcome: list.phase === 'needsYou' && list.finishedAt !== null ? 'done' : OUTCOME[list.phase],
    stepsDone: list.tasks.filter(one => one.status === 'done').length,
    stepsTotal: list.tasks.length,
    ...(list.hasPlan && list.plannedCount > 0 ? { stepsPlanned: list.plannedCount } : {}),
    newTokens: tokens - cached,
    cachedTokens: cached,
    doneSteps: list.hasPlan ? list.tasks.filter(one => one.status === 'done').map(one => one.name) : [],
    doneNotes: list.hasPlan ? list.tasks.filter(one => one.status === 'done').map(one => one.summary ?? '') : [],
    openSteps: list.hasPlan ? list.tasks.filter(one => one.status !== 'done').map(one => one.name) : [],
    filesAdded: added,
    filesChanged: [...new Set(files.filter(one => !one.isNew && !added.includes(one.path)).map(one => one.path))],
    isQuickAnswer: !list.hasPlan,
    costUsd,
    doneUnits: timed.reduce((sum, one) => sum + SIZE_WEIGHT[one.size], 0),
    doneMs: timed.reduce((sum, one) => sum + (one.finishedAt! - one.startedAt!), 0),
    check: jobCheck(list.tasks),
    doneWhen: list.doneWhen ?? null,
    goal: list.goal ?? null,
    forYou: list.forYou ?? [],
    decided: list.decided ?? [],
    aim: list.aim ?? null,
    later: list.later ?? [],
  }
}

/** How long one unit of step size takes in this project, from its finished jobs; null until there is enough to go on. */
export function paceFromHistory(entries: readonly GlanceHistoryEntry[], project: string): number | null {
  let units = 0
  let ms = 0
  for (const one of entries) {
    if (one.project === project && one.outcome === 'done' && (one.doneUnits ?? 0) > 0 && (one.doneMs ?? 0) > 0) {
      units += one.doneUnits!
      ms += one.doneMs!
    }
  }

  return units >= MIN_PACE_UNITS ? Math.round(ms / units) : null
}

/** A stored day's entries; a missing or wrong value reads as none. */
export function dayEntries(stored: unknown): GlanceHistoryEntry[] {
  return Array.isArray(stored) ? (stored as GlanceHistoryEntry[]) : []
}

/** The store key of one chat's jobs on a day: each chat rewrites only its own, so two chats never lose each other's. */
export function historyKey(day: string, sessionId: string): string {
  return `${HISTORY_PREFIX}${day}:${sessionId}`
}

/** The day a history key is for. */
export function historyDay(key: string): string {
  return key.slice(HISTORY_PREFIX.length, HISTORY_PREFIX.length + 'YYYY-MM-DD'.length)
}

/** Keys from before 0.25, when every chat's jobs of a day shared one key. */
export function sharedDayKeys(keys: readonly string[]): string[] {
  return keys.filter(key => key.startsWith(HISTORY_PREFIX) && key.length === HISTORY_PREFIX.length + 'YYYY-MM-DD'.length)
}

/** The jobs of several stored lists, each once (the later list's copy wins), oldest first. */
export function mergedEntries(stored: readonly unknown[]): GlanceHistoryEntry[] {
  const byJob = new Map<string, GlanceHistoryEntry>()
  for (const one of stored.flatMap(dayEntries)) byJob.set(one.jobId, one)

  return [...byJob.values()].sort((a, b) => a.startedAt - b.startedAt)
}

/** The day's entries with this one added, or replacing its earlier self. */
export function upsertEntry(entries: unknown, entry: GlanceHistoryEntry): GlanceHistoryEntry[] {
  return [...dayEntries(entries).filter(one => one.jobId !== entry.jobId), entry].sort((a, b) => a.startedAt - b.startedAt)
}

/** Store keys of days older than the history keeps. */
export function expiredHistoryKeys(keys: readonly string[], now: number): string[] {
  const oldest = dayKey(now - HISTORY_DAYS * DAY_MS)

  return keys.filter(key => key.startsWith(HISTORY_PREFIX) && key.slice(HISTORY_PREFIX.length) < oldest)
}

/** The folder name people know a project by. */
export function projectName(project: string): string {
  return project.split(/[\\/]/).filter(Boolean).pop() ?? project
}

/** The day before or after a YYYY-MM-DD day. */
export function shiftDay(day: string, by: number): string {
  const [year, month, date] = day.split('-').map(Number)

  return dayKey(new Date(year!, month! - 1, date! + by, 12).getTime())
}

/** The days the weekly report covers: the day picked and the 6 before it. */
export const WEEK_DAYS = 7

function dateLabel(day: string, options: Intl.DateTimeFormatOptions): string {
  const [year, month, date] = day.split('-').map(Number)
  try {
    return new Date(year!, month! - 1, date!, 12).toLocaleDateString(currentLang() === 'el' ? 'el-GR' : currentLang() === 'de' ? 'de-DE' : 'en-GB', options)
  } catch {
    return day
  }
}

/** YYYY-MM-DD as "30 Sep 2026"; left as it is where the runtime has no date names. */
export const shortDay = (day: string) => dateLabel(day, currentLang() === 'de' ? { day: '2-digit', month: '2-digit', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' })

/** "Tuesday 6 October 2026". */
export const longDay = (day: string) => dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Time as a manager would say it: "under a minute", "12 min", "1 h 5 min". */
export function plainDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000)
  if (minutes < 1) return tr('under a minute')
  if (minutes < 60) return tr('{0} min', minutes)

  return minutes % 60 ? tr('{0} h {1} min', Math.floor(minutes / 60), minutes % 60) : tr('{0} h', Math.floor(minutes / 60))
}

/**
 * A short daily update for the team, a manager or a CEO: what got done, what is still open, and the time
 * spent. Plain words only: no tokens, models or file names, and quick questions are left out.
 */
export function teamReport(
  view: { day: string; project: string; entries: GlanceHistoryEntry[] },
  span: 'day' | 'week' = 'day',
): string {
  const jobs = view.entries.filter(one => !one.isQuickAnswer)
  const took = (one: GlanceHistoryEntry) =>
    one.finishedAt === null ? '' : ` (${plainDuration(one.finishedAt - one.startedAt)})`
  const heading =
    span === 'week'
      ? tr('Weekly update · {0} · {1} to {2}', projectName(view.project), shortDay(shiftDay(view.day, -(WEEK_DAYS - 1))), shortDay(view.day))
      : tr('Daily update · {0} · {1}', projectName(view.project), longDay(view.day))
  // Each standing goal the jobs worked toward, and how they did.
  const goals = [...new Set(jobs.map(one => one.goal).filter(Boolean))].map(goal => {
    const toward = jobs.filter(one => one.goal === goal)
    const finished = toward.filter(one => one.outcome === 'done').length
    const tested = toward.filter(one => one.check === 'passed').length
    return toward.length === 1
      ? tr('Goal: {0} · 1 task, {1} finished, {2} tested', goal!, finished, tested)
      : tr('Goal: {0} · {1} tasks, {2} finished, {3} tested', goal!, toward.length, finished, tested)
  })
  const lines = [heading, ...goals, '']

  if (jobs.length === 0) {
    return [...lines, span === 'week' ? tr('No planned work was recorded this week.') : tr('No planned work was recorded on this day.')].join('\n')
  }

  const done = jobs.filter(one => one.outcome === 'done')
  const open = jobs.filter(one => one.outcome !== 'done' && one.outcome !== 'stuck')
  const blocked = jobs.filter(one => one.outcome === 'stuck')

  if (done.length > 0) {
    lines.push(tr('Done'))
    for (const one of done) {
      lines.push(`• ${one.title}${took(one)}${one.check ? ` · ${tr(CHECK_WORDS[one.check])}` : ''}`)
      if (one.aim) lines.push(`  ${tr('Outcome: {0}', one.aim)}`)
      if (one.doneWhen) lines.push(`  ${tr('Done when: {0}', one.doneWhen)}`)
      for (const item of one.decided ?? []) lines.push(`  ${tr('Decided: {0}', item)}`)
      for (const item of one.later ?? []) lines.push(`  ${tr('Later: {0}', item)}`)
      const notes = one.doneNotes ?? []
      if (notes.some(Boolean)) {
        // What each step got done, in Claude's words where it gave them.
        one.doneSteps.forEach((name, at) => lines.push(`  ✓ ${notes[at] || name}`))
      } else if (one.doneSteps.length > 1) {
        lines.push(`  ${one.doneSteps.join(' · ')}`)
      }
    }
    lines.push('')
  }
  if (open.length > 0) {
    // "Open", not "in progress": a stopped job is here too, and nobody may be on it right now.
    lines.push(tr('Still open'))
    for (const one of open) {
      const first = one.openSteps[0] ?? ''
      // German keeps its capital: the step may start with a noun.
      const next = currentLang() === 'de' ? first : `${first.charAt(0).toLowerCase()}${first.slice(1)}`
      lines.push(
        `• ${
          next
            ? tr('{0}: {1} of {2} steps done; next: {3}', one.title, one.doneSteps.length, one.stepsTotal, next)
            : tr('{0}: {1} of {2} steps done', one.title, one.doneSteps.length, one.stepsTotal)
        }`,
      )
      for (const item of one.decided ?? []) lines.push(`  ${tr('Decided: {0}', item)}`)
    }
    lines.push('')
  }
  // What only the person can do or decide, from any job, and the jobs that got stuck.
  const forYou = jobs.flatMap(one => (one.forYou ?? []).map(item => `• ${one.title}: ${item}`))
  if (blocked.length > 0 || forYou.length > 0) {
    lines.push(tr('Needs attention'))
    for (const one of blocked) lines.push(`• ${tr('{0}: it got stuck and needs a decision', one.title)}`)
    lines.push(...forYou)
    lines.push('')
  }

  const time = jobs.reduce((sum, one) => sum + (one.finishedAt === null ? 0 : one.finishedAt - one.startedAt), 0)
  lines.push(
    jobs.length === 1
      ? tr('{0} of 1 task finished · {1} of work', done.length, plainDuration(time))
      : tr('{0} of {1} tasks finished · {2} of work', done.length, jobs.length, plainDuration(time)),
  )

  return lines.join('\n')
}

const weekday = (day: string) => dateLabel(day, { weekday: 'long' })

/**
 * A personal summary of the 7 days up to `day`, across every project: how many steps Claude checked off,
 * in how many tasks, the time, the busiest day and the biggest tasks. Plain words, made to share.
 */
/** Of the planned jobs that say how big their first plan was, how many ended with more steps than it. */
export function planGrowth(entries: readonly GlanceHistoryEntry[]): { grew: number; planned: number } {
  const planned = entries.filter(one => !one.isQuickAnswer && (one.stepsPlanned ?? 0) > 0)
  return { grew: planned.filter(one => one.stepsTotal > one.stepsPlanned!).length, planned: planned.length }
}

/** "2 of 5 grew past their first plan", or '' when no job says how big its first plan was. */
export function growthWords(entries: readonly GlanceHistoryEntry[]): string {
  const { grew, planned } = planGrowth(entries)
  return planned === 0 ? '' : tr('{0} of {1} grew past their first plan', grew, planned)
}

export function weekSummary(entries: readonly GlanceHistoryEntry[], day: string): string {
  const jobs = entries.filter(one => !one.isQuickAnswer)
  const heading = tr('Your week with Claude · {0} to {1}', shortDay(shiftDay(day, -(WEEK_DAYS - 1))), shortDay(day))
  if (jobs.length === 0) {
    return `${heading}\n\n${tr('No planned work was recorded this week. Ask Claude for something with a few steps, and it shows here.')}`
  }

  const steps_ = (count: number) => (count === 1 ? tr('1 step') : tr('{0} steps', count))
  const tasks_ = (count: number) => (count === 1 ? tr('1 task') : tr('{0} tasks', count))
  const steps = jobs.reduce((sum, one) => sum + one.doneSteps.length, 0)
  const finished = jobs.filter(one => one.outcome === 'done').length
  const time = jobs.reduce((sum, one) => sum + (one.finishedAt === null ? 0 : one.finishedAt - one.startedAt), 0)
  const projects = new Set(jobs.map(one => one.project))
  const perDay = new Map<string, number>()
  for (const one of jobs) perDay.set(dayKey(one.startedAt), (perDay.get(dayKey(one.startedAt)) ?? 0) + 1)
  const [busiest, busiestCount] = [...perDay].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]!
  const biggest = [...jobs].filter(one => one.doneSteps.length > 0).sort((a, b) => b.doneSteps.length - a.doneSteps.length).slice(0, 3)

  const lines = [
    heading,
    '',
    tr('Claude checked off {0} in {1}, and finished {2} of them.', steps_(steps), tasks_(jobs.length), finished),
    projects.size > 1 ? tr('Time at work: {0}, across {1} projects.', plainDuration(time), projects.size) : tr('Time at work: {0}.', plainDuration(time)),
  ]
  if (perDay.size > 1) lines.push(tr('Busiest day: {0}, with {1}.', weekday(busiest), tasks_(busiestCount)))
  const growth = planGrowth(jobs)
  if (growth.planned > 0) lines.push(tr('{0} of {1} tasks grew past their first plan.', growth.grew, growth.planned))
  if (biggest.length > 0) {
    lines.push('', tr('Biggest tasks'))
    for (const one of biggest) lines.push(`• ${one.title} (${steps_(one.doneSteps.length)})`)
  }

  return lines.join('\n')
}
