export interface Lesson {
  id: string
  week: number
  title: string
  term: string
  intro: string
  steps: string[]
  example: string
  practice: string
  solution: string
  english: string
  questions: { ask: string; options: [string, string, string]; correct: number; why: string }[]
}
