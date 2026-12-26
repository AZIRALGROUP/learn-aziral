import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/app/contexts/AuthContext'
import PremiumPage from '@/learning/premium/PremiumPage'
import { Navbar } from '@/app/components/Navbar'

const statusPath = '/api/learning/paid/cryptography'
const lesson = {
  id: 'aes', title: 'Проверочный урок', intro: 'Текст урока', steps: ['Шаг'],
  example: 'Пример', practice: 'Задача', solution: 'Решение', english: 'Summary',
  questions: [{ask: 'Вопрос', options: ['A', 'B', 'C'], correct: 0, why: 'Объяснение'}],
}

function openLesson() {
  render(<AuthProvider>
    <MemoryRouter initialEntries={['/courses/cryptography/premium/aes']}>
      <Navbar/>
      <Routes>
        <Route path="/courses/:course/premium/:unit?" element={<PremiumPage/>}/>
      </Routes>
    </MemoryRouter>
  </AuthProvider>)
}

function mockServer() {
  const state = { session: 200, access: 200, statusChecks: 0 }
  const user = {id: 7, name: 'Test user', role: 'user'}
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, data: string) => storage.set(key, data),
  })
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/auth/me') {
      return state.session === 200 ? Response.json(user) : Response.json({}, {status: state.session})
    }
    if (url === statusPath) {
      state.statusChecks++
      return state.access === 200
        ? Response.json({course: 'cryptography', price: 1990, currency: 'KZT', access: true, salesEnabled: false, order: null})
        : Response.json({}, {status: state.access})
    }
    if (url === statusPath + '/content') return Response.json({weeks: [{week: 3, title: 'Неделя', lessons: [lesson]}]})
    if (url === statusPath + '/progress') {
      const progress = init?.method === 'PUT' ? JSON.parse(String(init.body)).progress : {done: [], answers: {}}
      return Response.json({userId: 7, revision: 0, progress})
    }
    return Response.json({}, {status: 404})
  }))
  return state
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('keeps the current lesson and draft on a gateway error, then closes the lesson on access denial', async () => {
  const server = mockServer()
  openLesson()
  const draft = await screen.findByRole('textbox')
  fireEvent.change(draft, {target: {value: 'Черновик ответа'}})

  server.access = 502
  const previousChecks = server.statusChecks
  await act(async () => { window.dispatchEvent(new Event('focus')) })
  expect(server.statusChecks).toBeGreaterThan(previousChecks)
  expect(screen.getByRole('textbox')).toBe(draft)
  expect(draft).toHaveValue('Черновик ответа')

  server.access = 403
  await act(async () => { window.dispatchEvent(new Event('focus')) })
  expect(await screen.findByRole('heading', {name: 'Полный курс'})).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
})

it('shows a session retry on a temporary error at startup and resumes the original lesson', async () => {
  const server = mockServer()
  server.session = 502
  openLesson()
  const retry = await screen.findByRole('button', {name: 'Повторить проверку'})
  expect(screen.queryByRole('link', {name: 'Войти'})).not.toBeInTheDocument()
  expect(screen.queryByRole('button', {name: 'Войти'})).not.toBeInTheDocument()
  expect(screen.getByText('Восстанавливаем связь…')).toBeInTheDocument()

  server.session = 200
  fireEvent.click(retry)
  expect(await screen.findByRole('heading', {name: lesson.title})).toBeInTheDocument()
})

it('offers sign-in after a confirmed missing session', async () => {
  const server = mockServer()
  server.session = 401
  openLesson()
  expect(await screen.findByRole('button', {name: 'Войти'})).toBeInTheDocument()
  expect(screen.queryByText('Восстанавливаем связь…')).not.toBeInTheDocument()
})
