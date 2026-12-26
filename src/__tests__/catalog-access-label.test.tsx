import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { CoursesPage } from '@/app/pages/CoursesPage'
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
})

it('replaces prices only on the scoped account’s open courses in the grid and trending row', async () => {
  session.user = {id: 16, role: 'admin'}
  render(<MemoryRouter><CoursesPage/></MemoryRouter>)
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
