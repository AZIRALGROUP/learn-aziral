import { week1 } from './week1'
import { week2 } from './week2'
import { oss } from './cases'
import { exam } from './exam'
import { archiveCases, oldUnit } from '../legacy'
import type { Topic } from './model'

const cases: Topic[] = oss.map(l => ({
  ...l, pages: '', oral: l.practice, answer: l.solution,
  questions: l.questions.map(q => {
    const alternatives = q.options.filter((_,i) => i !== q.correct)
    return [q.ask, q.options[q.correct], alternatives[0], alternatives[1], q.why]
  }),
}))
export const sections = [
  {id:'week1', name:'Основы защиты ОС и CyberOps', label:'Неделя 1', topics:week1},
  {id:'week2', name:'Угрозы, вредоносное ПО и сети', label:'Неделя 2', topics:week2},
  {id:'test-threats', name:'Угрозы в повседневной жизни', label:'Практика', topics:cases.slice(0,3)},
  {id:'test-network', name:'Сетевые ситуации', label:'Практика', topics:cases.slice(3)},
]
export const topics = sections.flatMap(s => s.topics)
export const base = '/courses/oss'
export const path = (unit: string) => base + '/' + unit
export const lessonById = new Map(topics.map(t => [t.id,t]))
export const bank = [
  ...topics.flatMap(t => t.questions.map(([ask,right,a,b,why],i) =>
    ({key:t.id+'-'+i, topic:t.id, ask, options:[right,a,b], why}))),
  ...exam.map(([topic,ask,right,a,b,c,why],i) =>
    ({key:'exam-'+i,topic,ask,options:[right,a,b,c],why})),
]
export const lookup = new Map(bank.map(q => [q.key,q]))
const tests = new Map<string,string[]>()
for (const s of sections) {
  for (const t of s.topics) tests.set('quiz-'+t.id,t.questions.map((_,i) => t.id+'-'+i))
  tests.set(s.id,s.topics.flatMap(t => tests.get('quiz-'+t.id)!))
}
tests.set('exam',exam.map((_,i) => 'exam-'+i))
export const testKeys = (unit:string) => tests.get(unit)
export const isUnit = (unit?: string) => !!unit &&
  (lessonById.has(unit) || tests.has(unit) || unit === 'review' || unit === 'oral')
export function shuffle<T>(items:T[]) {
  const copy = [...items]
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1))
    const item = copy[i]
    copy[i] = copy[j]
    copy[j] = item
  }
  return copy
}

type Card = {due:number, level:number}
export type Run = { keys:string[], picks:number[] }
export type Progress = {
  done: string[]
  answers: Record<string,number>
  cards: Record<string,Card>
  runs: Record<string,Run>
  last?: string
}
export type Session = { p:Progress, save:(p:Progress)=>void }
export const mistakes = (p:Progress) => bank.filter(q => p.answers[q.key] > 0).map(q => q.key)
export function dueTopics(p:Progress, now:number) {
  return topics.filter(t => p.cards[t.id]?.due <= now)
    .sort((a,b) => p.cards[a.id].due-p.cards[b.id].due)
}
export function schedule(card:Card | undefined, recalled:boolean, now:number): Card {
  const intervals = [1,3,7,14,30]
  if (!recalled) return {due:now+600000,level:0}
  const level = Math.min(card?.level ?? 0,intervals.length-1)
  return {due:now+intervals[level]*86400000,level:level+1}
}
export function next(p:Progress) {
  for (const s of sections) {
    const unfinished = s.topics.find(t => !p.done.includes(t.id))
    if (unfinished) return unfinished.id
    if (tests.get(s.id)!.some(key => !(key in p.answers))) return s.id
  }
  return mistakes(p).length ? 'review' : 'exam'
}
export function sanitize(cache?: Partial<Progress>):Progress {
  const p:Progress = {done:[], answers:{}, cards:{}, runs:{}}
  for (const t of topics) {
    if (Array.isArray(cache?.done) && cache.done.includes(t.id)) p.done.push(t.id)
    const card = cache?.cards?.[t.id]
    if (card && Number.isSafeInteger(card.due) && card.due >= 0 && card.due <= 8.64e15 &&
        Number.isInteger(card.level) && card.level >= 0 && card.level <= 5) {
      p.cards[t.id] = {due:card.due,level:card.level}
    }
  }
  for (const q of bank) {
    const n = cache?.answers?.[q.key]
    if (n !== undefined && Number.isInteger(n) && q.options[n]) p.answers[q.key]=n
  }
  for (const [id,keys] of tests) {
    const run = cache?.runs?.[id]
    if (run && Array.isArray(run.keys) && run.keys.length === keys.length &&
        new Set(run.keys).size === keys.length && run.keys.every(k=>keys.includes(k)) &&
        Array.isArray(run.picks) && run.picks.length <= keys.length &&
        run.picks.every((v,i)=>Number.isInteger(v) && lookup.get(run.keys[i])?.options[v])) {
      p.runs[id] = {keys:[...run.keys],picks:[...run.picks]}
    }
  }
  if (cache && isUnit(cache.last)) p.last=cache.last
  return p
}

export function read(key:string):Progress {
  try {
    const cache = JSON.parse(localStorage.getItem(key) || '{}')
    const p = sanitize(cache)
    // Once synced, the versioned server state is authoritative.
    if (cache?.synced) return p
    const legacyKey = key.replace('oss:v1','crypto:v1')
    try { archiveCases(legacyKey, JSON.parse(localStorage.getItem(legacyKey) || '{}')) } catch { /* No readable history. */ }
    const history = JSON.parse(localStorage.getItem(key.replace('oss:v1','oss:archive')) || '{}')
    for (const t of topics) {
      if (!p.done.includes(t.id) && Array.isArray(history?.done) && history.done.includes(t.id)) p.done.push(t.id)
    }
    for (const l of oss) l.questions.forEach((q,i) => {
      const id = l.id+'-'+i
      const pick = history?.answers?.[id]
      if (!(id in p.answers) && [0,1,2].includes(pick)) p.answers[id] = pick === q.correct ? 0 : pick < q.correct ? pick+1 : pick
    })
    if (!p.last && oldUnit(history?.unit) && !cache?.done) p.last=history.unit
    return sanitize(p)
  } catch { return sanitize() }
}
