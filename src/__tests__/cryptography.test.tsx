import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { base, blocks, lessons, missed, nextUnit, path, questions, readProgress } from '@/learning/cryptography/course'
import CryptographyPage from '@/learning/cryptography/CryptographyPage'

vi.mock('@/app/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }))
function open(route: string) {
  render(<MemoryRouter initialEntries={[route]}><Routes>
    <Route path={base + '/:unit?'} element={<CryptographyPage/>}/>
  </Routes></MemoryRouter>)
}
beforeEach(() => {
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  })
})
afterEach(() => {cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks()})

describe('Public cryptography course', () => {
  it('covers each lesson once and has valid answers and explanations', () => {
    expect(new Set(lessons.map(l => l.id)).size).toBe(24)
    expect(new Set(questions.map(q => q.key)).size).toBe(57)
    expect(blocks).toHaveLength(7)
    for (const q of questions) {
      expect(q.options[q.correct]).toBeTruthy()
      expect(new Set(q.options).size).toBe(3)
      expect(q.why.trim().length).toBeGreaterThan(10)
    }
  })
  it('isolates local progress and handles corrupt storage', () => {
    localStorage.setItem('broken', '{')
    expect(nextUnit(readProgress('broken'))).toBe('cia')
    localStorage.setItem('one', JSON.stringify({done:['cia','keys','auth','auth','other'], answers:{'cia-0':2,'cia-1':8}}))
    const p = readProgress('one')
    expect(p.done).toHaveLength(3)
    expect(nextUnit(p)).toBe(blocks[0].id)
    expect(missed(p)).toHaveLength(1)
    expect(missed(readProgress('two'))).toHaveLength(0)
  })
  it('lets guests complete the first lesson and continue on reload', () => {
    open(base)
    fireEvent.click(screen.getByText('Начать курс'))
    fireEvent.click(screen.getByText('Завершить и продолжить'))
    cleanup()
    open(base)
    expect(screen.getByText('Продолжить')).toHaveAttribute('href',path('keys'))
  })
  it('resumes a quiz and removes corrected mistakes from review', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    open(path(blocks[0].id))
    fireEvent.click(screen.getByText(questions[0].options[0]))
    expect(screen.getByRole('status')).toHaveTextContent(questions[0].why)
    cleanup()
    open(path(blocks[0].id))
    expect(screen.getByText(questions[1].ask)).toBeInTheDocument()
    cleanup()
    open(path('review'))
    fireEvent.click(screen.getByText(questions[0].options[questions[0].correct]))
    fireEvent.click(screen.getByText('Результаты'))
    expect(screen.getByText('Верно 1 из 1')).toBeInTheDocument()
    cleanup()
    open(path('review'))
    expect(screen.getByText('Ошибок пока нет')).toBeInTheDocument()
  })
  it('converts O to A in the ASCII lesson', () => {
    open(path('ascii'))
    for (const w of [8,4,2]) fireEvent.click(screen.getByRole('button',{name:'Вес '+w}))
    expect(screen.getByText('A · 01000001 · Hex 41')).toBeInTheDocument()
  })
})
