import type { PublicCourseId } from '../publicCourses'

export type CourseId = PublicCourseId
export type OrderStatus = 'requested' | 'invoiced' | 'paid' | 'cancelled'
export type Order = {
  id: string
  status: OrderStatus
  phone: string
  price: number
  created: string
  updated: string
}
export type AdminOrder = Order & {
  course: CourseId
  userId: number
  name: string
  email: string
  paymentRef?: string
}
export type Access = {
  course: CourseId
  price: number
  currency: 'KZT'
  access: boolean
  salesEnabled: boolean
  order: Order | null
}
export type Lesson = {
  id: string
  title: string
  intro: string
  steps: string[]
  example: string
  practice: string
  solution: string
  english: string
  questions: {
    ask: string
    options: [string, string, string]
    correct: number
    why: string
  }[]
}
export type Week = {
  week: number
  title: string
  lessons: Lesson[]
}

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function paidApi<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' = 'GET',
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const timeout = AbortSignal.timeout(15000)
  const response = await fetch('/api/learning/paid/' + path, {
    method,
    credentials: 'include',
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    ...(method === 'GET' ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
      keepalive: method === 'PUT',
    }),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, typeof data?.error === 'string' ? data.error : 'Не удалось выполнить запрос')
  }
  if (!data || typeof data !== 'object') throw new Error('Некорректный ответ сервера')
  return data as T
}

export const courseName = (course: CourseId) => course === 'oss' ? 'Безопасность ОС' : 'Криптография'
export const premiumPath = (course: CourseId, unit?: string) => '/courses/' + course + '/premium' + (unit ? '/' + unit : '')
export const money = (amount: number) => amount.toLocaleString('ru-RU') + ' ₸'
export const statusLabel: Record<OrderStatus, string> = {
  requested: 'Ожидает выставления счёта',
  invoiced: 'Счёт выставлен',
  paid: 'Оплата подтверждена',
  cancelled: 'Заявка отменена',
}

export function normalizePhone(value: string): string | null {
  let digits = value.replace(/[^0-9]/g, '')
  if (digits.length === 10) digits = '7' + digits
  if (digits.length === 11 && digits.startsWith('8')) digits = '7' + digits.slice(1)
  return /^7[67]\d{9}$/.test(digits) ? '+' + digits : null
}
