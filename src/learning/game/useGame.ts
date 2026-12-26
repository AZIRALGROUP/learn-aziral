import { useCallback, useEffect, useRef, useState } from 'react'
import { learningApi } from '../api'

export type GameTask = {
  id: string
  title: string
  progress: number
  target: number
  reward: number
  completed: boolean
}

export type GameAchievement = {
  id: string
  title: string
  description: string
  earnedAt: number | null
}

export type DailyQuestion = {
  id: string
  course: 'oss' | 'cryptography'
  ask: string
  options: string[]
  answer: number | null
  correct?: number
  explanation?: string
  en?: {ask: string; options: string[]; explanation?: string}
}

export type GameState = {
  userId: number
  xp: number
  level: number
  levelXp: number
  nextLevelXp: number
  streak: number
  bestStreak: number
  day: string
  resetAt: number
  tasks: GameTask[]
  achievements: GameAchievement[]
  challenge: { questions: DailyQuestion[]; answered: number; correct: number }
}

// Each mounted account owns its requests. A slow refresh cannot replace a newer
// answer result, and requests belonging to a previous account are discarded.
export function useGame(userId: number, refreshKey?: string | number, readOnly = false) {
  const [data, setData] = useState<GameState | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const current = useRef<AbortController | null>(null)
  const answering = useRef(false)
  const previousRefreshKey = useRef(refreshKey)

  const request = useCallback(async (answer?: { day: string; questionId: string; answer: number }) => {
    if (answering.current) return false
    current.current?.abort()
    const controller = new AbortController()
    current.current = controller
    if (answer) {
      answering.current = true
      setSubmitting(true)
    }
    setError('')
    try {
      const endpoint = answer ? '/gamification/answer' : readOnly ? '/gamification/summary' : '/gamification'
      const result = await learningApi<GameState>(endpoint, answer ? 'POST' : 'GET', answer ? {...answer, userId} : undefined, controller.signal)
      if (controller.signal.aborted || current.current !== controller) return false
      if (result.userId !== userId || !Number.isFinite(result.xp) || !Array.isArray(result.tasks) || !Array.isArray(result.achievements) || !Array.isArray(result.challenge?.questions)) {
        throw new Error('Не удалось проверить прогресс аккаунта')
      }
      setData(result)
      return true
    } catch (e) {
      if (controller.signal.aborted || current.current !== controller) return false
      // Another device may have answered a question, or a new day may have
      // begun between rendering the question and submitting it.
      if (answer && e instanceof Error && 'status' in e && e.status === 409) {
        try {
          const latest = await learningApi<GameState>('/gamification', 'GET', undefined, controller.signal)
          if (!controller.signal.aborted && current.current === controller && latest.userId === userId) setData(latest)
        } catch { /* retry stays available below */ }
      }
      if (!controller.signal.aborted && current.current === controller) {
        setError(e instanceof Error && e.message ? e.message : 'Не удалось загрузить прогресс. Попробуй ещё раз.')
      }
      return false
    } finally {
      if (current.current === controller) {
        current.current = null
        if (answer) {
          answering.current = false
          setSubmitting(false)
        }
      }
    }
  }, [userId, readOnly])

  useEffect(() => {
    const timer = window.setTimeout(() => { void request() }, 0)
    const refresh = () => { if (document.visibilityState === 'visible') void request() }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const interval = window.setInterval(refresh, 60_000)
    return () => {
      window.clearTimeout(timer)
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      current.current?.abort()
      current.current = null
      answering.current = false
    }
  }, [request])

  useEffect(() => {
    const previous = previousRefreshKey.current
    previousRefreshKey.current = refreshKey
    if (refreshKey === undefined || refreshKey === previous) return
    const timer = window.setTimeout(() => { void request() }, 200)
    return () => window.clearTimeout(timer)
  }, [refreshKey, request])

  const resetAt = data?.resetAt
  useEffect(() => {
    if (!resetAt) return
    // Refresh shortly after the server's day boundary; a minimum interval
    // avoids spinning if the device clock runs ahead of the server.
    const timer = window.setTimeout(() => { void request() }, Math.max(5000, Math.min(86_400_000, resetAt - Date.now() + 1000)))
    return () => window.clearTimeout(timer)
  }, [resetAt, request])

  return { data, error, submitting, refresh: () => request(), answer: (day: string, questionId: string, answer: number) => request({ day, questionId, answer }) }
}
