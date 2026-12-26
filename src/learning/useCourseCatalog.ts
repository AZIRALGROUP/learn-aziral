import { useEffect, useMemo, useState } from 'react'
import type { Course } from './publicCourses'

type Snapshot = { accountId: number | null; courses: Course[]; loadedAt: number }
type Load = 'loading' | 'ready' | 'error'

const CATALOG_TIMEOUT_MS = 6000
const CATALOG_FRESH_MS = 45_000
let lastCatalog: Snapshot | undefined

export function useCourseCatalog(accountId: number | null, checkingAccount: boolean) {
  const [snapshot, setSnapshot] = useState(() => lastCatalog)
  const [load, setLoad] = useState<Load>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (checkingAccount) return
    const cached = lastCatalog
    if (attempt === 0 && cached?.accountId === accountId && Date.now() - cached.loadedAt < CATALOG_FRESH_MS) {
      setSnapshot(cached)
      setLoad('ready')
      return
    }

    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(CATALOG_TIMEOUT_MS)])
    setLoad('loading')
    async function loadCourses() {
      try {
        const response = await fetch('/api/courses', {
          credentials: accountId === null ? 'omit' : 'include',
          signal,
        })
        if (!response.ok) throw new Error('Could not load the catalog')
        const courses: Course[] = await response.json()
        signal.throwIfAborted()
        if (!Array.isArray(courses)) throw new Error('Invalid catalog response')
        const next = { accountId, courses, loadedAt: Date.now() }
        lastCatalog = next
        setSnapshot(next)
        setLoad('ready')
      } catch {
        if (!controller.signal.aborted) setLoad('error')
      }
    }
    void loadCourses()
    return () => controller.abort()
  }, [accountId, checkingAccount, attempt])

  const courses = useMemo(() => {
    if (!snapshot) return []
    if (!checkingAccount && snapshot.accountId === accountId) return snapshot.courses
    // Catalog entries are public. An enrollment badge belongs to its own account.
    return snapshot.courses.map(course => ({...course, enrolled: 0}))
  }, [snapshot, accountId, checkingAccount])

  return { courses, loading: load === 'loading', failed: load === 'error', retry: () => setAttempt(n => n + 1) }
}
