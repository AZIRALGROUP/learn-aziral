// Choices are shuffled at the start of each attempt.
export type Item = [prompt: string, correct: string, alternative: string, other: string, explanation: string]
export type Topic = {
  id: string
  title: string
  pages: string
  intro: string
  steps: string[]
  example: string
  oral: string
  answer: string
  english: string
  questions: Item[]
}
