import { start } from './start'
import { crypto } from './crypto'
import { oss } from './oss'
import type { Lesson } from './model'

function block(id: string, title: string, period: string, lessons: Lesson[]) {
  const questions = lessons.flatMap(lesson => lesson.questions.map((item, i) => ({
    ...item, key: lesson.id + '-' + i, lesson,
  })))
  return { id, title, period, lessons, questions }
}

export const blocks = [
  block('test-basics', 'Защита информации и ключи', 'Неделя 1', start.slice(0, 3)),
  block('test-math', 'Биты, XOR и арифметика', 'Неделя 1', start.slice(3, 6)),
  block('test-ciphers', 'Классические шифры', 'Неделя 2', start.slice(6)),
  block('test-keys', 'От AES до RSA', 'Недели 3-6', crypto.slice(0, 4)),
  block('test-trust', 'Хеши, подписи и TLS', 'Недели 7-10', crypto.slice(4)),
  block('test-threats', 'Угрозы и защита', 'OSS · Часть 1', oss.slice(0, 3)),
  block('test-network', 'Безопасность сетей', 'OSS · Часть 2', oss.slice(3)),
]
export type Block = typeof blocks[number]
export const lessons = blocks.flatMap(b => b.lessons)
export const questions = blocks.flatMap(b => b.questions)
export const base = '/cryptography'
export const path = (id: string) => base + '/' + id
export type Progress = {
  done: string[]
  answers: Record<string, number>
  unit?: string
}
export type Save = (state: Progress) => void

export const guestKey = 'aziral:crypto:v1:guest'
export const isUnit = (id?: string) => id === 'review' ||
  lessons.some(l => l.id === id) || blocks.some(b => b.id === id)

export function sanitize(data?: Partial<Progress>): Progress {
  const result: Progress = { done: [], answers: {} }
  const done = data?.done
  if (Array.isArray(done)) result.done = lessons.filter(l => done.includes(l.id)).map(l => l.id)
  for (const q of questions) {
    const n = data?.answers?.[q.key]
    if (n !== undefined && Number.isInteger(n) && q.options[n] !== undefined) result.answers[q.key] = n
  }
  if (isUnit(data?.unit)) result.unit = data?.unit
  return result
}

export function readProgress(key: string): Progress {
  try { return sanitize(JSON.parse(localStorage.getItem(key) || '{}')) }
  catch { return sanitize() }
}

export const missed = (p: Progress) => questions.filter(q =>
  q.key in p.answers && p.answers[q.key] !== q.correct)

export function nextUnit(p: Progress) {
  for (const b of blocks) {
    const next = b.lessons.find(l => !p.done.includes(l.id))
    if (next) return next.id
    if (b.questions.some(q => !(q.key in p.answers))) return b.id
  }
  return missed(p).length ? 'review' : null
}
