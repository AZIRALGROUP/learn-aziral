import { ApiError, paidApi, type CourseId, type Week, type Lesson } from './api'

export type Progress = { done: string[], answers: Record<string, number>, last?: string }
type Snapshot = { userId: number, revision: number, progress: Progress }
type State = {
  progress: Progress
  phase: 'loading' | 'saving' | 'saved' | 'offline' | 'expired'
  refresh: number
  temporary: boolean
}
export type Question = Lesson['questions'][number] & { key: string, lesson: Lesson }

export function buildSpec(weeks: Week[]) {
  const lessons = weeks.flatMap(week => week.lessons)
  const questions: Question[] = lessons.flatMap(lesson =>
    lesson.questions.map((question, index) => ({ ...question, key: lesson.id + '-' + index, lesson })),
  )
  const byKey = new Map(questions.map(question => [question.key, question]))
  const units = new Set([
    ...lessons.flatMap(lesson => [lesson.id, 'quiz-' + lesson.id]),
    ...weeks.map(week => 'week' + week.week),
    'review',
  ])
  function sanitize(raw?: Partial<Progress>): Progress {
    const done = Array.isArray(raw?.done) ? lessons.filter(l => raw.done?.includes(l.id)).map(l => l.id) : []
    const answers: Record<string, number> = {}
    for (const question of questions) {
      const answer = raw?.answers?.[question.key]
      if (typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < question.options.length) {
        answers[question.key] = answer
      }
    }
    const last = typeof raw?.last === 'string' && units.has(raw.last) ? raw.last : undefined
    return { done, answers, ...(last ? { last } : {}) }
  }
  function next(progress: Progress): string | undefined {
    for (const lesson of lessons) {
      if (!progress.done.includes(lesson.id)) return lesson.id
      if (lesson.questions.some((_, i) => !(lesson.id + '-' + i in progress.answers))) return 'quiz-' + lesson.id
    }
    if (questions.some(question => question.key in progress.answers && progress.answers[question.key] !== question.correct)) return 'review'
    return undefined
  }
  return { lessons, questions, units, byKey, sanitize, next }
}
export type Spec = ReturnType<typeof buildSpec>
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function mergeProgress(spec: Spec, remote: Progress, local: Progress, base?: Progress): Progress {
  const answers = { ...remote.answers }
  for (const { key } of spec.questions) {
    if (base) {
      if (local.answers[key] === base.answers[key]) continue
      if (key in local.answers) answers[key] = local.answers[key]
      else delete answers[key]
    } else if (!(key in answers) && key in local.answers) {
      answers[key] = local.answers[key]
    }
  }
  return spec.sanitize({
    done: [...remote.done, ...local.done],
    answers,
    last: base && local.last !== base.last ? local.last : remote.last ?? local.last,
  })
}

function readCached(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null') }
  catch { return null }
}

function readLegacy(userId: number, spec: Spec): Progress {
  const convert = (key: string) => {
    const data = readCached(key) as (Progress & { unit?: string }) | null
    if (!data) return spec.sanitize()
    const last = data.last ?? (data.unit === 'test-keys' ? 'week3' : data.unit === 'test-trust' ? 'week7' : data.unit)
    return spec.sanitize({ ...data, last })
  }
  const archived = convert('aziral:crypto:paid-legacy:' + userId)
  const original = convert('aziral:crypto:v1:' + userId)
  return mergeProgress(spec, archived, original)
}

export class PremiumProgress {
  readonly spec: Spec
  private readonly key: string
  private readonly course: CourseId
  private readonly userId: number
  private state: State
  private base?: Snapshot
  private running = false
  private listeners = new Set<() => void>()

  constructor(course: CourseId, userId: number, weeks: Week[]) {
    this.spec = buildSpec(weeks)
    this.key = 'aziral:paid:v1:' + course + ':' + userId
    this.course = course
    this.userId = userId
    const cached = readCached(this.key) as { progress?: Progress, synced?: Snapshot } | null
    const synced = cached?.synced
    if (synced?.userId === userId && Number.isSafeInteger(synced.revision) && synced.revision >= 0) {
      this.base = { ...synced, progress: this.spec.sanitize(synced.progress) }
    }
    let progress = this.spec.sanitize(cached?.progress)
    if (!this.base && course === 'cryptography') {
      progress = mergeProgress(this.spec, progress, readLegacy(userId, this.spec))
    }
    this.state = { progress, phase: 'loading', refresh: 0, temporary: false }
  }

  get = () => this.state
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private update(phase: State['phase'], progress = this.state.progress, refresh = false) {
    let temporary = false
    try { localStorage.setItem(this.key, JSON.stringify({ progress, synced: this.base })) }
    catch { temporary = true }
    this.state = { phase, progress, refresh: this.state.refresh + Number(refresh), temporary }
    this.listeners.forEach(listener => listener())
  }

  save = (progress: Progress) => {
    const clean = this.spec.sanitize(progress)
    if (equal(clean, this.state.progress) || this.state.phase === 'expired') return
    this.update('saving', clean)
    void this.sync(!this.base)
  }

  visit = (unit: string) => this.save({ ...this.state.progress, last: unit })
  reload = () => { void this.sync(true) }

  private async request(snapshot?: Snapshot) {
    const data = await paidApi<Snapshot>(this.course + '/progress', snapshot ? 'PUT' : 'GET', snapshot)
    if (data.userId !== this.userId) throw new ApiError(403, 'Аккаунт изменился')
    if (!Number.isSafeInteger(data.revision) || data.revision < 0 ||
        !Array.isArray(data.progress?.done) || !data.progress.answers) throw new Error('Некорректный ответ сервера')
    return { ...data, progress: this.spec.sanitize(data.progress) }
  }

  private async sync(pull: boolean) {
    if (this.running) return
    this.running = true
    try {
      let conflicts = 0
      while (true) {
        if (pull || !this.base) {
          const server = await this.request()
          const local = this.state.progress
          const merged = mergeProgress(this.spec, server.progress, local, this.base?.progress)
          this.base = server
          pull = false
          const dirty = !equal(merged, server.progress)
          this.update(dirty ? 'saving' : 'saved', merged, !equal(local.answers, merged.answers))
          if (!dirty) return
        }
        const sent = this.state.progress
        try {
          this.base = await this.request({ ...this.base, progress: sent })
        } catch (e) {
          if (e instanceof ApiError && e.status === 409 && ++conflicts <= 3) {
            pull = true
            continue
          }
          throw e
        }
        const pending = !equal(this.state.progress, sent)
        this.update(pending ? 'saving' : 'saved')
        if (!pending) return
      }
    } catch (e) {
      const expired = e instanceof ApiError && (e.status === 401 || e.status === 403)
      this.update(expired ? 'expired' : 'offline')
    } finally {
      this.running = false
    }
  }
}
