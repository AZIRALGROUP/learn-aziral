import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { CoursesPage } from '@/app/pages/CoursesPage'
import { CourseDetailPage } from '@/app/pages/CourseDetailPage'
import { PremiumPanel } from '@/learning/premium/PremiumPage'
import type { Course } from '@/learning/publicCourses'

const session = vi.hoisted(() => ({user: null as {id: number; role: string} | null}))
vi.mock('@/app/contexts/AuthContext', () => ({useAuth: () => session}))

const paidCourse: Course = {
  id: 7, title: 'Docker fixture', description: 'Course description', price: 12000,
  category: 'devops', level: 'beginner', duration: null, instructor_name: 'AZIRAL',
  students_count: 10, lessons_count: 5, image: null, enrolled: 1, avg_rating: null, rating_count: 0,
}
const freeCourse = {...paidCourse, id: 17, title: 'Free fixture', price: 0}
const upcomingPaidCourse = {...paidCourse, id: 23, title: 'Unopened fixture', enrolled: 0}

beforeEach(async () => {
  await i18n.changeLanguage('ru')
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('fetch', vi.fn(async () => Response.json([paidCourse, freeCourse, upcomingPaidCourse])))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('replaces prices only on the scoped account’s open courses in the grid and trending row', async () => {
  session.user = {id: 16, role: 'admin'}
  let respond!: (response: Response) => void
  const request = vi.fn(() => new Promise<Response>(resolve => {respond = resolve}))
  vi.stubGlobal('fetch', request)
  render(<MemoryRouter><CoursesPage/></MemoryRouter>)
  expect(screen.getByRole('link', {name: /Криптография/})).toBeInTheDocument()
  expect(screen.getByRole('link', {name: /Безопасность ОС/})).toBeInTheDocument()
  expect(screen.getByText('Загружаем каталог…')).toBeInTheDocument()
  await act(async () => {respond(Response.json([paidCourse, freeCourse, upcomingPaidCourse]))})
  const dockerCards = await screen.findAllByRole('link', {name: /Docker fixture/})
  expect(dockerCards).toHaveLength(2)
  for (const card of dockerCards) {
    expect(within(card).getByText('Доступ открыт')).toBeInTheDocument()
    expect(card).not.toHaveTextContent('₸')
  }
  for (const name of [/Криптография/, /Безопасность ОС/]) {
    const card = screen.getByRole('link', {name})
    expect(within(card).getByText('Доступ открыт')).toBeInTheDocument()
    expect(card).not.toHaveTextContent('₸')
  }
  for (const card of screen.getAllByRole('link', {name: /Free fixture/})) {
    expect(within(card).getByText('Бесплатно')).toBeInTheDocument()
  }
  for (const card of screen.getAllByRole('link', {name: /Unopened fixture/})) {
    expect(card).toHaveTextContent('₸')
  }
  cleanup()
  render(<MemoryRouter><CoursesPage/></MemoryRouter>)
  expect(screen.getAllByRole('link', {name: /Docker fixture/})).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', {name: 'Бесплатные'}))
  expect(screen.getAllByRole('link', {name: /Free fixture/})).not.toHaveLength(0)
  expect(request).toHaveBeenCalledTimes(1)
})

it.each([null, {id: 99, role: 'admin'}, {id: 16, role: 'user'}])(
  'preserves public prices outside the verified account (%j)',
  async user => {
    session.user = user
    render(<MemoryRouter><CoursesPage/></MemoryRouter>)
    for (const card of await screen.findAllByRole('link', {name: /Docker fixture/})) {
      expect(card).toHaveTextContent(`${paidCourse.price.toLocaleString()} ₸`)
    }
    expect(screen.getByRole('link', {name: /Криптография/})).toHaveTextContent('₸')
    expect(screen.queryByText('Доступ открыт')).not.toBeInTheDocument()
  },
)

it('keeps the previous catalog usable if a refresh times out and offers a new attempt', async () => {
  session.user = {id: 122, role: 'user'}
  const request = vi.fn(async () => Response.json([paidCourse, freeCourse]))
  vi.stubGlobal('fetch', request)
  render(<MemoryRouter><CoursesPage/></MemoryRouter>)
  await screen.findAllByRole('heading', {name: paidCourse.title})
  cleanup()

  const future = Date.now() + 60_000
  vi.spyOn(Date, 'now').mockReturnValue(future)
  const timeout = new AbortController()
  vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(timeout.signal)
  request.mockImplementationOnce((_url?: string, options?: RequestInit) => new Promise((_, reject) => {
    options?.signal?.addEventListener('abort', () => reject(options.signal?.reason), {once: true})
  }))
  render(<MemoryRouter><CoursesPage/></MemoryRouter>)
  expect(screen.getAllByRole('heading', {name: paidCourse.title})).not.toHaveLength(0)
  await act(async () => {timeout.abort(new DOMException('Timed out', 'TimeoutError'))})
  expect(screen.getByRole('alert')).toHaveTextContent('Ошибка загрузки')
  expect(screen.getAllByRole('heading', {name: paidCourse.title})).not.toHaveLength(0)
  fireEvent.click(screen.getByRole('button', {name: 'Попробовать снова'}))
  expect(request).toHaveBeenCalledTimes(3)
})

function openDetail() {
  return render(<MemoryRouter initialEntries={['/courses/7']}><Routes>
    <Route path="/courses/:id" element={<CourseDetailPage/>}/>
  </Routes></MemoryRouter>)
}

it.each([true, false])('loads the course without waiting for extras and respects personal pricing (%s)', async personal => {
  session.user = {id: personal ? 16 : 99, role: 'admin'}
  const detail = {...paidCourse, content: null, quizzes_count: 0, lessons_preview: []}
  vi.stubGlobal('fetch', vi.fn(async (path: string) => {
    if (path === '/api/courses/7') return Response.json(detail)
    return new Promise<Response>(() => {})
  }))
  const view = openDetail()
  await screen.findByRole('heading', {name: paidCourse.title, level: 1})
  if (personal) {
    expect(screen.getAllByText('Доступ открыт')).toHaveLength(2)
    expect(view.container).not.toHaveTextContent('₸')
    expect(view.container).not.toHaveTextContent('Единовременная оплата')
  } else {
    expect(screen.getAllByText(`${paidCourse.price.toLocaleString()} ₸`)).toHaveLength(2)
    expect(screen.queryByText('Доступ открыт')).not.toBeInTheDocument()
  }
  expect(screen.getByRole('link', {name: 'Продолжить обучение'})).toBeInTheDocument()
})

it('replaces the price with the personal label after the full course access is checked', async () => {
  session.user = {id: 16, role: 'admin'}
  let respond!: (response: Response) => void
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => {respond = resolve})))
  const view = render(<MemoryRouter><PremiumPanel course="cryptography"/></MemoryRouter>)
  expect(screen.getByText('Проверяем доступ к курсу…')).toBeInTheDocument()
  expect(view.container).not.toHaveTextContent('₸')
  await act(async () => {respond(Response.json({access: true}))})
  expect(screen.getByText('Доступ открыт')).toBeInTheDocument()
  expect(view.container).not.toHaveTextContent('₸')
})
