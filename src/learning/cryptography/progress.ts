import { archivePaidCrypto } from './paidLegacy'
import { archiveCases, oldCases } from '../legacy'
import { guestKey, questions, readProgress, sanitize, type Progress } from './course'

type Snapshot = { userId: number; revision: number; progress: Progress; legacy?: Pick<Progress, 'done' | 'answers'> }
type Phase = 'loading' | 'guest' | 'saving' | 'saved' | 'offline' | 'expired'
type State = { progress: Progress; phase: Phase; temporary: boolean; refresh: number }
const same = (a: Progress, b: Progress) => JSON.stringify(sanitize(a)) === JSON.stringify(sanitize(b))

// Only replay edits made since the last acknowledged snapshot. Missing answers
// in a newer server snapshot may be an intentional restart of a quiz.
export function mergeProgress(remote: Progress, local: Progress, base?: Progress): Progress {
  const answers = { ...remote.answers }
  for (const {key} of questions) {
    if (base ? local.answers[key] === base.answers[key] : key in remote.answers) continue
    if (key in local.answers) answers[key] = local.answers[key]
    else delete answers[key]
  }
  const unit = base && local.unit !== base.unit ? local.unit : remote.unit ?? local.unit
  return sanitize({ done: [...remote.done, ...local.done], answers, unit })
}

async function request(userId: number, payload?: Snapshot): Promise<Snapshot> {
  // The independently deployed API still stores old case results in this row.
  // Preserve them across crypto writes without counting them as crypto progress.
  const progress = payload && {
    ...payload.progress,
    done: [...payload.progress.done, ...(payload.legacy?.done ?? [])],
    answers: {...payload.progress.answers, ...payload.legacy?.answers},
  }
  const response = await fetch('/api/learning/cryptography', {
    method: payload ? 'PUT' : 'GET', credentials: 'include', cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    ...(payload && { keepalive: true, headers: {'Content-Type':'application/json'}, body: JSON.stringify({ userId, revision: payload.revision, progress }) }),
  })
  if (!response.ok) throw new Error(String(response.status))
  const data: Snapshot = await response.json()
  if (data.userId !== userId) throw new Error('403')
  if (!Number.isSafeInteger(data.revision) || data.revision < 0 ||
      !Array.isArray(data.progress?.done) || !data.progress.answers) throw new Error('invalid')
  try { archiveCases('aziral:crypto:v1:' + userId, data.progress); archivePaidCrypto('aziral:crypto:v1:' + userId,data.progress) } catch { /* Storage may be disabled. */ }
  const legacy = {
    done: data.progress.done.filter(id => oldCases.includes(id)),
    answers: Object.fromEntries(Object.entries(data.progress.answers).filter(([key]) => key.startsWith('oss-'))),
  }
  return { ...data, legacy, progress: sanitize(data.progress) }
}

export class CourseProgress {
  private readonly key: string
  private readonly userId?: number
  private state: State
  private base?: Snapshot
  private running = false
  private listeners = new Set<() => void>()

  constructor(userId?: number) {
    this.userId = userId
    this.key = userId ? 'aziral:crypto:v1:' + userId : guestKey
    try { const previous = JSON.parse(localStorage.getItem(this.key) || '{}'); archiveCases(this.key,previous); archivePaidCrypto(this.key,previous) } catch { /* Unavailable cache. */ }
    this.state = {progress:readProgress(this.key), phase:userId ? 'loading' : 'guest', temporary:false, refresh:0}
    if (userId) {
      try {
        const saved = JSON.parse(localStorage.getItem(this.key) || '{}')?.synced
        if (saved?.userId === userId && Number.isSafeInteger(saved.revision)) {
          this.base = {userId, revision:saved.revision, legacy:saved.legacy, progress:sanitize(saved.progress)}
        }
      } catch { /* Old clients stored just the progress. */ }
    }
  }

  get = () => this.state
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private update(phase: Phase, progress = this.state.progress, refresh = false) {
    let temporary = false
    try {
      localStorage.setItem(this.key, JSON.stringify({ ...progress, synced:this.base }))
    } catch { temporary = true }
    this.state = { phase, progress, temporary, refresh: this.state.refresh + Number(refresh) }
    this.listeners.forEach(notify => notify())
  }

  save = (progress: Progress) => {
    if (same(this.state.progress, progress)) return
    this.update(this.userId ? 'saving' : 'guest', sanitize(progress))
    void this.sync(!this.base)
  }

  reload = () => { void this.sync(true) }

  private async sync(pull: boolean) {
    if (!this.userId || this.running) return
    this.running = true
    try {
      let conflicts = 0
      while (true) {
        if (pull || !this.base) {
          const server = await request(this.userId)
          const local = this.state.progress
          const merged = mergeProgress(server.progress, local, this.base?.progress)
          this.base = server
          pull = false
          const dirty = !same(merged, server.progress)
          if (!dirty || !same(merged, local)) {
            this.update(dirty ? 'saving' : 'saved', merged,
              JSON.stringify(merged.answers) !== JSON.stringify(local.answers))
          }
          if (!dirty) return
        }
        const sent = this.state.progress
        try {
          this.base = await request(this.userId, { ...this.base, progress: sent })
        } catch (e) {
          if (e instanceof Error && e.message === '409' && ++conflicts <= 3) {
            pull = true
            continue
          }
          throw e
        }
        // Actions taken while the PUT was in flight are sent in the next round.
        const pending = !same(this.state.progress, sent)
        this.update(pending ? 'saving' : 'saved')
        if (!pending) return
      }
    } catch (e) {
      this.update(e instanceof Error && ['401','403'].includes(e.message) ? 'expired' : 'offline')
    } finally {
      this.running = false
    }
  }
}
