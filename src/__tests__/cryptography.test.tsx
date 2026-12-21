import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { base, blocks, guestKey, lessons, missed, nextUnit, path, questions, readProgress } from '@/learning/cryptography/course'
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
    expect(new Set(lessons.map(l => l.id)).size).toBe(10)
    expect(new Set(questions.map(q => q.key)).size).toBe(21)
    expect(blocks).toHaveLength(3)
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
  it('resumes a quiz with answers merged in a non-sequential order', () => {
    const q = blocks[0].questions[2]
    localStorage.setItem(guestKey, JSON.stringify({done:[], answers:{[q.key]:q.correct}}))
    open(path(blocks[0].id))
    expect(screen.getByText(questions[0].ask)).toBeInTheDocument()
    expect(screen.getByRole('progressbar',{name:'Вопросы'})).toHaveAttribute('value','1')
  })
  it('checks a typed practice answer, hides the solution until checked, and allows retry', () => {
    open(path('xor'))
    const input = screen.getByRole('textbox',{name:'Твой ответ'})
    const check = screen.getByRole('button',{name:'Проверить ответ'})
    expect(check).toBeDisabled()
    expect(screen.queryByText(lessons.find(l => l.id === 'xor')!.solution)).not.toBeInTheDocument()
    fireEvent.change(input,{target:{value:'0101'}})
    fireEvent.click(check)
    expect(screen.getByText(/Пока не получилось/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Подсказка'}))
    expect(screen.getByText(/Одинаковые биты дают 0/)).toBeInTheDocument()
    fireEvent.change(input,{target:{value:'1100'}})
    fireEvent.click(check)
    expect(screen.getByText('Верно!')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Попробовать снова'}))
    expect(input).toHaveValue('')
  })
  it('converts O to A in the ASCII lesson', () => {
    open(path('ascii'))
    for (const w of [8,4,2]) fireEvent.click(screen.getByRole('button',{name:'Вес '+w}))
    expect(screen.getByText('A · 01000001 · Hex 41')).toBeInTheDocument()
  })
})
