import { useLearningLanguage } from '../language'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, ChevronDown, ChevronRight, ListChecks, Lock, RotateCw, X } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { isPublicCourse } from '../publicCourses'
import { usesPersonalAccessLabel } from '../personalAccessLabel'
import { ApiError, courseName, money, normalizePhone, paidApi, premiumPath, statusLabel, type Access, type CourseId, type Lesson, type Week } from './api'
import { PremiumProgress, type Question } from './progress'
import { englishPremiumPreviews, premiumPreviews } from './preview'
import { englishOutcomes, outcomes } from './outcomes'
import { CourseLanguage } from '../CourseLanguage'
import { GameSummary } from '../game/GameSummary'
import '../course.css'
import './premium.css'

const MAIN_SITE = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com'
const login = (course: CourseId) => MAIN_SITE + '/login?redirect=' + encodeURIComponent(window.location.origin + premiumPath(course))

const EnglishLessons = createContext<ReadonlyMap<string, Lesson> | undefined>(undefined)

function usePaidText() {
  const {english,tr} = useLearningLanguage()
  const translations = useContext(EnglishLessons)
  const textFor = (lesson: Lesson) => english ? translations?.get(lesson.id) ?? lesson : lesson
  const questionText = (question: Question) => {
    const lesson = textFor(question.lesson)
    const index = Number(question.key.slice(lesson.id.length + 1))
    return {...question, ...lesson.questions[index], lesson}
  }
  return {english,tr,textFor,questionText}
}

const englishOrderStatus = {
  requested:'Waiting for an invoice',invoiced:'Invoice sent',
  paid:'Payment confirmed',cancelled:'Request canceled',
}

function useAccess(course: CourseId, userId?: number) {
  const { refetch } = useAuth()
  const [state, setState] = useState<{ data?: Access, error?: string }>({})
  const [busy, setBusy] = useState(false)
  const checkVersion = useRef(0)
  const invalidateCheck = useCallback(() => { checkVersion.current++ }, [])
  const refresh = useCallback(async (signal?: AbortSignal) => {
    if (!userId) return
    const version = ++checkVersion.current
    const isCurrent = () => !signal?.aborted && version === checkVersion.current
    setBusy(true)
    try {
      const data = await paidApi<Access>(course, 'GET', undefined, signal)
      if (isCurrent()) setState({ data })
    } catch (e) {
      if (!isCurrent()) return
      const denied = e instanceof ApiError && (e.status === 401 || e.status === 403)
      const error = e instanceof Error ? e.message : 'Не удалось проверить доступ'
      setState(previous => ({ data: denied ? undefined : previous.data, error }))
      if (denied) void refetch()
    } finally {
      if (isCurrent()) setBusy(false)
    }
  }, [course, userId, refetch])
  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    const update = () => { if (document.visibilityState === 'visible') void refresh(controller.signal) }
    window.addEventListener('focus', update)
    window.addEventListener('online', update)
    document.addEventListener('visibilitychange', update)
    const timer = window.setInterval(update, 30000)
    return () => {
      controller.abort()
      invalidateCheck()
      window.clearInterval(timer)
      window.removeEventListener('focus', update)
      window.removeEventListener('online', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [invalidateCheck, refresh])
  return {
    ...state, busy,
    refresh: () => refresh(),
    accept: (data: Access) => {
      invalidateCheck()
      setBusy(false)
      setState({ data })
    },
  }
}

function PreviewWeeks({ course, unlocked }: { course: CourseId, unlocked: boolean }) {
  const { english, tr } = useLearningLanguage()
  return <div className="premium-weeks">
    {(english ? englishPremiumPreviews : premiumPreviews)[course].map(week => <details className="cr-section" key={week.week}>
      <summary>
        <span className="cr-order">{String(week.week).padStart(2, '0')}</span>
        <span><small>{tr('Неделя ', 'Week ')}{week.week}</small>{week.title}</span>
        <small>{week.lessons.length} {tr('ур.', 'lessons')}</small>
        {!unlocked && <Lock size={16} className="premium-lock"/>}
        <ChevronDown size={18}/>
      </summary>
      <p className="premium-week-goal"><strong>{tr('Навык недели', 'Skill for this week')}</strong> {(english ? englishOutcomes : outcomes)[course].weeks[week.week - 3]}</p>
      {week.lessons.map(lesson => <Link key={lesson.id} to={premiumPath(course, lesson.id)} className="cr-row">
        {unlocked ? <BookOpen size={17}/> : <Lock size={16}/>}
        <span>{lesson.title}<small>{tr('Вопросов для проверки · ', 'Quiz questions · ')}{lesson.questionCount}</small></span><ChevronRight size={16}/>
      </Link>)}
    </details>)}
  </div>
}

function courseStats(course: CourseId) {
  const lessons = premiumPreviews[course].flatMap(week => week.lessons)
  return { lessons: lessons.length, questions: lessons.reduce((n, l) => n + l.questionCount, 0) }
}

function CourseBenefits({ course }: { course: CourseId }) {
  const { english, tr } = useLearningLanguage()
  const { lessons, questions } = courseStats(course)
  return <div className="premium-benefits">
    <div className="premium-numbers">
      <div><strong>8</strong><span>{tr('недель обучения', 'weeks')}</span></div>
      <div><strong>{lessons}</strong><span>{tr('уроков и заданий', 'lessons and exercises')}</span></div>
      <div><strong>{questions}</strong><span>{tr('вопросов с разбором', 'questions with explanations')}</span></div>
    </div>
    <h3>{tr('Чему научишься', 'What you\'ll learn')}</h3>
    <ul>{(english ? englishOutcomes : outcomes)[course].highlights.map(text => <li key={text}><CircleCheck size={19}/><span>{text}</span></li>)}</ul>
    <p>{tr('В каждом уроке - пример, задача для самостоятельного решения, объяснение на английском и тест с обратной связью. Прогресс сохраняется в аккаунте.', 'Every lesson includes a worked example, a practice task, a sample explanation, and a quiz with feedback. Your account saves your progress.')}</p>
  </div>
}

function Panel({ course, userId, personalAccess }: { course: CourseId, userId?: number, personalAccess: boolean }) {
  const { english, tr } = useLearningLanguage()
  const { t } = useTranslation()
  const { data } = useAccess(course, userId)
  return <section className="premium-panel">
    <div className="premium-offer">
      <div>
        <span className="cr-label">{tr('Продолжение курса', 'Continue learning')}</span>
        <h2>{tr('Недели 3-10', 'Weeks 3-10')}</h2>
        <p>{(english ? englishOutcomes : outcomes)[course].goal}</p>
        {data?.access
          ? <span className="cr-done"><Check size={16}/> {personalAccess ? t('courses.access_open') : tr('Полный доступ открыт', 'Full access unlocked')}</span>
          : personalAccess && !data
            ? <p role="status">{tr('Проверяем доступ к курсу…', 'Checking course access…')}</p>
            : <span className="premium-price">{money(data?.price ?? 1990)} <small>{tr('за весь курс, один платёж', 'one payment for the full course')}</small></span>}
      </div>
      <Link className="cr-btn" to={premiumPath(course)}>
        {data?.access ? tr('Продолжить недели 3-10', 'Continue for weeks 3-10') : data?.order && data.order.status !== 'cancelled' ? tr('Проверить заявку', 'Check your request') : data?.salesEnabled ? tr('Открыть полный курс', 'Unlock the full course') : tr('Посмотреть полный курс', 'Explore the full course')} <ArrowRight size={17}/>
      </Link>
    </div>
    <CourseBenefits course={course}/>
    <PreviewWeeks course={course} unlocked={data?.access === true}/>
  </section>
}

export function PremiumPanel({ course }: { course: CourseId }) {
  const { user } = useAuth()
  return <Panel key={course + ':' + (user?.id ?? 'guest')} course={course} userId={user?.id} personalAccess={usesPersonalAccessLabel(user)}/>
}

function Checkout({ course, access, userId }: { course: CourseId, access: ReturnType<typeof useAccess>, userId?: number }) {
  const { english, tr } = useLearningLanguage()
  const { data, error, busy, refresh, accept } = access
  const [phone, setPhone] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const order = data?.order
  const activeOrder = order && order.status !== 'cancelled'
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (submitting || !data?.salesEnabled) return
    const normalized = normalizePhone(phone)
    if (!normalized) {
      setFormError(tr('Укажите номер телефона в формате +7 7XX XXX XX XX', 'Enter the phone number in the format +7 7XX XXX XX XX'))
      return
    }
    setFormError('')
    setSubmitting(true)
    try { accept(await paidApi<Access>(course + '/order', 'POST', { phone: normalized })) }
    catch (e) { setFormError(e instanceof Error ? e.message : tr('Не удалось отправить заявку', 'I was unable to submit an application.')) }
    finally { setSubmitting(false) }
  }

  return <article className="cr-paper">
    <p className="cr-label">{tr(courseName(course), course === 'oss' ? 'Operating System Security' : 'Cryptography')} {tr('· недели 3-10', '• Weeks 3-10')}</p>
    <h1>{tr('Полный курс', 'Full course')}</h1>
    <p className="cr-intro">{(english ? englishOutcomes : outcomes)[course].goal}</p>
    <div className="premium-total">
      <p className="premium-price">{money(data?.price ?? 1990)}</p>
      <p>{tr('Один платёж за все оставшиеся 8 недель. Доступ в одном аккаунте на телефоне и компьютере.', 'One payment for the remaining 8 weeks, one phone and one computer account.')}</p>
    </div>
    <CourseBenefits course={course}/>
    {userId && error && <p role="alert">{error} <button className="cr-plain" type="button" onClick={refresh}>{tr('Повторить', 'Retry')}</button></p>}
    {!userId ? <>
      <p>{tr('Войдите в аккаунт AZIRAL, чтобы проверить доступность покупки и сохранить доступ на всех устройствах.', 'Sign in to your AZIRAL account to check the availability of the purchase and save access on all devices.')}</p>
      <a className="cr-btn" href={login(course)}>{tr('Войти ', 'Sign in ')}<ArrowRight size={17}/></a>
    </> : !data ? (error ? null : <p role="status">{tr('Проверяем доступ к курсу…', 'Checking course access…')}</p>) : activeOrder ? (
      <div className="premium-checkout">
        <h2>{(english ? englishOrderStatus : statusLabel)[order.status]}</h2>
        <p>{tr('Номер для счёта ', 'Invoice phone number: ')}{order.phone} · {money(order.price)}</p>
        {order.status === 'requested' && <p>{tr('Администратор выставит счёт в Halyk Onlinebank. Оплачивайте только после получения счёта.', 'The administrator will issue an invoice to Halyk Onlinebank. Pay only after you receive the invoice.')}</p>}
        {order.status === 'invoiced' && <p>{tr('Откройте Halyk, затем «Платежи» и «Выставленные счета». Оплатите счёт на ', 'In Halyk, open Payments, then Invoices. Pay the invoice for ')}{money(order.price)}{tr('. Доступ откроется после подтверждения поступления администратором.', '. Access opens once the payment is confirmed.')}</p>}
        {order.status === 'paid' && <p>{tr('Оплата подтверждена. Обновите доступ к курсу.', 'Payment confirmed. Update course access.')}</p>}
        <button className="cr-btn cr-light" type="button" disabled={busy} onClick={refresh}><RotateCw size={16}/> {busy ? tr('Проверяем…', 'Checking…') : tr('Проверить статус', 'Check status.')}</button>
      </div>
    ) : !data.salesEnabled ? (
      <div className="premium-checkout">
        <h2>{tr('Подключаем оплату Halyk QR', 'Halyk QR payments are being set up')}</h2>
        <p>{tr('Сейчас можно изучать бесплатные уроки. Оформление покупки откроется после подключения банка.', 'You can start with the free lessons. Purchases will open once Halyk QR is ready.')}</p>
        <Link className="cr-btn" to={'/courses/' + course}>{tr('Продолжить бесплатно ', 'Continue for free ')}<ArrowRight size={17}/></Link>
        <button className="cr-plain" disabled={busy} onClick={refresh}><RotateCw size={16}/> {tr('Проверить доступность', 'Check availability')}</button>
      </div>
    ) : (
      <form className="premium-checkout" onSubmit={submit}>
        {order?.status === 'cancelled' && <p>{tr('Предыдущая заявка отменена. Можно оформить новую.', 'The previous application has been cancelled. A new application can be made.')}</p>}
        <h2>{tr('Получить счёт Halyk', 'Request a Halyk invoice')}</h2>
        <p>{tr('Оставьте телефон, привязанный к Halyk. Администратор выставит счёт через Onlinebank, проверит оплату и откроет курс.', 'Enter the mobile number linked to your Halyk account. We will send an invoice through Onlinebank and unlock the course after confirming payment.')}</p>
        <label className="premium-field">{tr('Телефон\n          ', 'Phone number\n          ')}<input value={phone} onChange={event => setPhone(event.target.value)} type="tel" autoComplete="tel" placeholder="+7 7XX XXX XX XX" required maxLength={30}/>
        </label>
        {formError && <p role="alert">{formError}</p>}
        <button className="cr-btn" disabled={submitting} type="submit">{submitting ? tr('Отправляем…', 'Sending…') : tr('Оформить заявку на счёт', 'Request invoice')} <ArrowRight size={17}/></button>
      </form>
    )}
    <h2>{tr('Что внутри полного курса', 'What\'s inside the full course')}</h2>
    <PreviewWeeks course={course} unlocked={false}/>
  </article>
}

function CourseOverview({ course, weeks, store, week }: { course: CourseId, weeks: Week[], store: PremiumProgress, week?: string }) {
  const { english, tr, textFor } = usePaidText()
  const { progress: p } = useSyncExternalStore(store.subscribe, store.get)
  const { lessons, questions, next } = store.spec
  const errors = questions.filter(q => q.key in p.answers && p.answers[q.key] !== q.correct)
  const resumeLesson = lessons.find(l => l.id === p.last && !p.done.includes(l.id))
  const resumeQuiz = lessons.find(l => 'quiz-' + l.id === p.last &&
    questions.some(q => q.lesson.id === l.id && !(q.key in p.answers)))
  const target = resumeLesson?.id ?? (resumeQuiz && 'quiz-' + resumeQuiz.id)
    ?? (p.last === 'review' && errors.length ? 'review' : next(p))
  const targetLesson = lessons.find(l => l.id === target || 'quiz-' + l.id === target)
  const targetWeek = weeks.find(w => w.lessons.some(l => l === targetLesson))
  const right = questions.filter(q => p.answers[q.key] === q.correct).length
  const mastered = weeks.filter(w => w.lessons.every(l => p.done.includes(l.id) &&
    l.questions.every((q, i) => p.answers[l.id + '-' + i] === q.correct))).length
  const started = p.done.length > 0 || Object.keys(p.answers).length > 0
  return <article className="cr-paper">
    <div className="cr-between"><span className="cr-label">{tr('Полный доступ', 'Full access')}</span><span className="cr-done"><Check size={15}/> {tr('Открыт', 'Unlocked')}</span></div>
    <h1>{tr('Недели 3-10', 'Weeks 3-10')}</h1>
    <div className="premium-mastery">
      <div><div className="cr-between"><span>{tr('Пройдено уроков', 'Completed lessons')}</span><strong>{p.done.length}/{lessons.length}</strong></div><progress value={p.done.length} max={lessons.length || 1} aria-label={tr('Пройденные уроки', 'Completed lessons')}/></div>
      <div><div className="cr-between"><span>{tr('Верные ответы', 'Correct answers')}</span><strong>{right}/{questions.length}</strong></div><progress value={right} max={questions.length || 1} aria-label={tr('Верные ответы', 'Correct answers')}/></div>
      <div className="premium-mastered"><CircleCheck size={21}/><span>{tr('Освоено недель ', 'Weeks mastered ')}<strong>{mastered}/{weeks.length}</strong><small>{tr('Для зачёта недели нужны все уроки и верные ответы', 'All the lessons and correct answers are needed to complete the week.')}</small></span></div>
    </div>
    <div className="premium-next">
      <span className="cr-label">{targetWeek ? tr('Неделя ', 'Week ') + targetWeek.week : target === 'review' ? tr('Закрепление', 'Review') : tr('Программа курса', 'Course syllabus')}</span>
      <h2>{target === 'review' ? tr('Разбери оставшиеся ошибки', 'Review your remaining mistakes') : targetLesson ? (target?.startsWith('quiz-') ? tr('Тест · ', 'Quiz · ') : '') + textFor(targetLesson).title : tr('Все уроки и тесты пройдены!', 'All lessons and tests passed!')}</h2>
      <div className="premium-inline-actions">
        <Link className="cr-btn" to={premiumPath(course, target || lessons[0]?.id)}>{target ? (started ? tr('Продолжить', 'Continue') : tr('Начать обучение', 'Start learning')) : tr('Повторить уроки', 'Repeat lessons')} <ArrowRight size={17}/></Link>
        {!!errors.length && target !== 'review' && <Link className="cr-plain" to={premiumPath(course, 'review')}>{tr('Ошибки · ', 'Mistakes · ')}{errors.length}</Link>}
      </div>
    </div>
    <h2>{tr('Программа', 'Syllabus')}</h2>
    {weeks.map(w => <details className="cr-section" key={w.week} open={week === 'week' + w.week || (!week && !!target && w.lessons.some(l => target === l.id || target === 'quiz-' + l.id))}>
      <summary><span className="cr-order">{String(w.week).padStart(2, '0')}</span><span><small>{tr('Неделя ', 'Week ')}{w.week}</small>{english ? englishPremiumPreviews[course].find(entry=>entry.week===w.week)?.title ?? w.title : w.title}</span><small>{w.lessons.filter(l => p.done.includes(l.id)).length}/{w.lessons.length}</small><ChevronDown size={18}/></summary>
      <p className="premium-week-goal"><strong>{tr('Навык недели', 'Skill for this week')}</strong> {(english ? englishOutcomes : outcomes)[course].weeks[w.week - 3]}</p>
      {w.lessons.map(lesson => <div key={lesson.id}>
        <Link to={premiumPath(course, lesson.id)} className="cr-row">{p.done.includes(lesson.id) ? <CircleCheck size={18} className="cr-done"/> : <span className="cr-empty"/>}<span>{textFor(lesson).title}</span><ChevronRight size={16}/></Link>
        <Link to={premiumPath(course, 'quiz-' + lesson.id)} className="cr-row cr-test"><ListChecks size={16}/><span>{tr('Тест ', 'Quiz ')}<small>{lesson.questions.filter((_, i) => lesson.id + '-' + i in p.answers).length}/{lesson.questions.length} {tr('ответов', 'answered')}</small></span><ChevronRight size={16}/></Link>
      </div>)}
    </details>)}
  </article>
}

function ReadLesson({ course, lesson: canonical, store }: { course: CourseId, lesson: Lesson, store: PremiumProgress }) {
  const { tr, textFor } = usePaidText()
  const lesson = textFor(canonical)
  const { progress } = useSyncExternalStore(store.subscribe, store.get)
  const [draft, setDraft] = useState('')
  const done = progress.done.includes(lesson.id)
  const position = store.spec.lessons.indexOf(canonical) + 1
  const week = premiumPreviews[course].find(w => w.lessons.some(l => l.id === lesson.id))
  function finish() {
    if (!done) store.save({ ...store.get().progress, done: [...store.get().progress.done, lesson.id] })
  }
  return <article className="cr-paper">
    <div className="cr-between"><span className="cr-label">{week && tr('Неделя ', 'Week ') + week.week}</span><span className="premium-position">{tr('Урок ', 'Lesson ')}{position}/{store.spec.lessons.length}</span></div>
    <h1>{lesson.title}</h1>
    <p className="cr-intro">{lesson.intro}</p>
    <ol>{lesson.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
    <pre>{lesson.example}</pre>
    <section className="premium-recall">
      <h2>{tr('Практика', 'Practice')}</h2>
      <p className="premium-preserve">{lesson.practice}</p>
      <label htmlFor="premium-recall-draft">{tr('Сформулируй решение своими словами', 'Explain your solution in your own words')}</label>
      <textarea id="premium-recall-draft" value={draft} onChange={e => setDraft(e.target.value)} rows={4} placeholder={tr('Как бы ты решил эту задачу?', 'How would you solve this problem?')}/>
      <small>{tr('Можно ответить вслух или использовать черновик. Черновик доступен в этом уроке до выхода.', 'Answer aloud or use the draft field. Your draft is available until you leave this lesson.')}</small>
      <details className="cr-review"><summary>{tr('Показать решение', 'Show solution')}</summary>
        <p className="premium-preserve">{lesson.solution}</p>
        <p className="premium-position">{tr('Сравни ответы. Какие детали стоит запомнить?', 'Compare the answers. What details are worth remembering?')}</p>
      </details>
    </section>
    <h2>{tr('Как объяснить на английском', 'Explain it in your own words')}</h2>
    <p>{tr('Попробуй объяснить идею без конспекта, затем сверься с примером.', 'Explain the idea from memory, then compare it with the example.')}</p>
    <details className="cr-review"><summary>{tr('Сверить ответ на английском', 'Show a sample answer')}</summary><p lang="en">{lesson.english}</p></details>
    <div className="cr-actions">
      <Link className="cr-btn" to={premiumPath(course, 'quiz-' + lesson.id)} onClick={finish}>{done ? tr('Перейти к тесту', 'Go to quiz') : tr('Завершить урок и перейти к тесту', 'Complete lesson and take quiz')} <ArrowRight size={17}/></Link>
      {done ? <span className="cr-done"><Check size={16}/> {tr('Пройдено', 'Completed')}</span> : <button className="cr-plain" onClick={finish}>{tr('Отметить пройденным', 'Mark as complete')}</button>}
    </div>
  </article>
}

function optionOrder(questions: Question[]) {
  return new Map(questions.map(q => {
    const indices = q.options.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const value = indices[i]
      indices[i] = indices[j]
      indices[j] = value
    }
    return [q.key, indices]
  }))
}

function Quiz({ course, lesson, store }: { course: CourseId, lesson?: Lesson, store: PremiumProgress }) {
  const { tr, textFor, questionText } = usePaidText()
  const { progress } = useSyncExternalStore(store.subscribe, store.get)
  const all = store.spec.questions.filter(q => !lesson || q.lesson.id === lesson.id)
  const wrong = (q: typeof all[number]) => q.key in progress.answers && progress.answers[q.key] !== q.correct
  const [queue, setQueue] = useState(() => lesson ? all.filter(q => !(q.key in progress.answers)) : all.filter(wrong))
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [orders, setOrders] = useState(() => optionOrder(all))
  const q = queue[index] && questionText(queue[index])
  const title = lesson ? textFor(lesson).title : tr('Повторение ошибок', 'Review mistakes')
  const result = lesson ? all : queue
  const errors = result.filter(wrong)
  const score = result.filter(q => progress.answers[q.key] === q.correct).length

  function reset(onlyErrors: boolean) {
    const items = onlyErrors ? errors : result
    if (!onlyErrors) {
      const answers = { ...store.get().progress.answers }
      for (const item of items) delete answers[item.key]
      store.save({ ...store.get().progress, answers })
    }
    setIndex(0)
    setChoice(null)
    setQueue(items)
    setOrders(optionOrder(all))
  }

  function answer(n: number) {
    if (!q || choice !== null) return
    setChoice(n)
    store.save({ ...store.get().progress, answers: { ...store.get().progress.answers, [q.key]: n } })
  }

  const nextUnit = store.spec.next(progress)
  if (!q) return <article className="cr-paper">
    <p className="cr-label">{title}</p>
    <div className="premium-result">
      <div className="premium-score">{result.length ? <>{Math.round(score / result.length * 100)}<small>%</small></> : <CircleCheck size={34}/>}</div>
      <div><h1>{result.length ? (tr('Верно ', 'Correct: ') + String(score) + tr(' из ', ' of ') + String(result.length)) : tr('Ошибок пока нет', 'No mistakes yet')}</h1>
        <p>{errors.length ? tr('Разбери вопросы, где ошибся, и попробуй снова.', 'Discuss the questions where you made a mistake and try again.') : tr('Отлично! Все ответы верны. Можно продолжать обучение.', 'All the answers are correct. We can keep learning.')}</p>
      </div>
    </div>
    <div className="cr-actions">
      {!!errors.length && <button className="cr-btn" onClick={() => reset(true)}>{tr('Повторить ошибки · ', 'Retry missed questions · ')}{errors.length} <RotateCw size={16}/></button>}
      {lesson && <button className="cr-btn cr-light" onClick={() => reset(false)}>{tr('Пройти заново', 'Retake quiz')}</button>}
      {nextUnit && nextUnit !== 'review' && <Link className={errors.length ? 'cr-plain' : 'cr-btn'} to={premiumPath(course, nextUnit)}>{tr('Продолжить курс ', 'Continue course ')}<ArrowRight size={16}/></Link>}
      <Link className="cr-plain" to={premiumPath(course)}>{tr('К программе ', 'Back to syllabus ')}<ArrowRight size={16}/></Link>
    </div>
    {result.map(questionText).map(item => <details className="cr-review" key={item.key} open={wrong(item)}>
      <summary>{progress.answers[item.key] === item.correct ? tr('Верно', 'Correct') : tr('Ошибка', 'Mistake')} · {item.ask}</summary>
      {wrong(item) && <p>{tr('Твой ответ - ', 'Your answer: ')}{item.options[progress.answers[item.key]]}</p>}
      <p><strong>{tr('Верный ответ - ', 'Correct answer: ')}{item.options[item.correct]}</strong></p>
      <p>{item.why}</p>
      <Link to={premiumPath(course, item.lesson.id)}>{item.lesson.title}</Link>
    </details>)}
  </article>
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{title}</span><span>{index + 1} / {queue.length}</span></div>
    {lesson && queue.length !== all.length && <p className="premium-position">{tr('Вопросы в этой попытке · ', 'Questions in this attempt · ')}{queue.length} {tr('из ', 'of ')}{all.length}</p>}
    <progress value={index + Number(choice !== null)} max={queue.length} aria-label={tr('Ответы на вопросы', 'Quiz progress')}/>
    <h1 className="cr-question">{q.ask}</h1>
    <div className="cr-choices">
      {orders.get(q.key)?.map((n, position) => {
        const right = choice !== null && n === q.correct
        const wrongChoice = choice === n && !right
        return <button key={n} disabled={choice !== null} className={right ? 'right' : wrongChoice ? 'wrong' : ''} onClick={() => answer(n)}>
          <span>{String.fromCharCode(65 + position)}</span>{q.options[n]}{right && <Check size={18} aria-label={tr('Верный ответ', 'Right answer.')}/>}{wrongChoice && <X size={18} aria-label={tr('Ошибка', 'Mistake')}/>}
        </button>
      })}
    </div>
    {choice !== null && <div className={'premium-feedback ' + (choice === q.correct ? 'premium-feedback-correct' : 'premium-feedback-wrong')}>
      <div role="status">
      <p><strong>{choice === q.correct ? tr('Верно. ', 'Correct: ') : tr('Правильный ответ - ', 'The correct answer is ') + q.options[q.correct] + '. '}</strong>{q.why}</p>
      </div>
      <button className="cr-btn" onClick={() => { setChoice(null); setIndex(index + 1); window.scrollTo(0, 0) }}>
        {index + 1 === queue.length ? tr('Результаты', 'Results') : tr('Следующий вопрос', 'Next question')} <ArrowRight size={17}/>
      </button>
    </div>}
  </article>
}

function Study({ course, userId, weeks, englishWeeks, unit }: { course: CourseId, userId: number, weeks: Week[], englishWeeks?: Week[], unit?: string }) {
  const { english, tr } = useLearningLanguage()
  const englishLessons = useMemo(() => englishWeeks && new Map(englishWeeks.flatMap(week => week.lessons.map(lesson => [lesson.id, lesson]))), [englishWeeks])
  const [store] = useState(() => new PremiumProgress(course, userId, weeks))
  const { phase, refresh, temporary, progress } = useSyncExternalStore(store.subscribe, store.get)
  const lesson = store.spec.lessons.find(item => item.id === unit)
  const quizLesson = store.spec.lessons.find(item => 'quiz-' + item.id === unit)
  const validUnit = !unit || store.spec.units.has(unit)
  useEffect(() => {
    store.reload()
    const pull = () => { if (document.visibilityState === 'visible') store.reload() }
    window.addEventListener('focus', pull)
    window.addEventListener('online', pull)
    document.addEventListener('visibilitychange', pull)
    const timer = window.setInterval(pull, 30000)
    return () => {
      window.removeEventListener('focus', pull)
      window.removeEventListener('online', pull)
      document.removeEventListener('visibilitychange', pull)
      window.clearInterval(timer)
    }
  }, [store])
  const active = phase !== 'loading' && phase !== 'expired'
  useEffect(() => {
    if (unit && validUnit && active) store.visit(unit)
  }, [unit, validUnit, active, store])
  if (!validUnit) return <Navigate to={premiumPath(course)} replace/>
  if (phase === 'loading') return <p role="status">{tr('Загружаем прогресс…', 'Loading progress…')}</p>
  if (phase === 'expired') return <article className="cr-paper"><h1>{tr('Проверьте доступ', 'Check access.')}</h1><p>{tr('Сеанс завершён или доступ изменился.', 'The session is over or access has changed.')}</p><a className="cr-btn" href={premiumPath(course)}>{tr('Обновить страницу', 'Update the page')}</a></article>
  return <EnglishLessons.Provider value={englishLessons}>
    {english && !englishWeeks && <p lang="en">The English translation is temporarily unavailable. This lesson is in Russian.</p>}
    <div className="cr-sync cr-sync-narrow">
      {phase === 'saved' && <span><Check size={15}/> {tr('Сохранено в аккаунте', 'Saved in the account.')}</span>}
      {phase === 'saving' && <span>{tr('Сохраняем прогресс…', 'Keeping the progress...')}</span>}
      {phase === 'offline' && <span role="alert">{tr('Нет связи. ', 'Connection lost. ')}<button onClick={store.reload}>{tr('Повторить', 'Retry')}</button></span>}
      {temporary && phase !== 'saved' && <span role="alert">{tr('Не удалось сохранить копию в этом браузере.', 'It was not possible to save a copy in this browser.')}</span>}
    </div>
    <div className="cr-game-slot"><GameSummary compact={!!(lesson || quizLesson || unit === 'review')} refreshKey={phase+':'+progress.done.length+':'+JSON.stringify(progress.answers)}/></div>
    {lesson ? <ReadLesson key={lesson.id} course={course} lesson={lesson} store={store}/>
      : quizLesson || unit === 'review' ? <Quiz key={(unit || '') + ':' + refresh} course={course} lesson={quizLesson} store={store}/>
        : <CourseOverview course={course} weeks={weeks} store={store} week={unit}/>}
  </EnglishLessons.Provider>
}

function PaidContent({ course, userId, unit, onForbidden }: { course: CourseId, userId: number, unit?: string, onForbidden: () => Promise<void> }) {
  const { tr } = useLearningLanguage()
  const [content, setContent] = useState<{weeks: Week[], englishWeeks?: Week[]}>()
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    paidApi<{ weeks: Week[], englishWeeks?: Week[] }>(course + '/content', 'GET', undefined, controller.signal).then(data => {
      if (!controller.signal.aborted) {
        if (!Array.isArray(data.weeks) || !data.weeks.length) throw new Error(tr('Материалы курса пока недоступны', 'Course materials are not yet available'))
        setContent(data)
      }
    }).catch(e => {
      if (!controller.signal.aborted) {
        setContent(undefined)
        setError(e instanceof Error ? e.message : tr('Не удалось загрузить материалы', 'We were unable to download the materials.'))
        if (e instanceof ApiError && [401, 403].includes(e.status)) void onForbidden()
      }
    })
    return () => controller.abort()
    // The content belongs to this keyed account/course. Do not re-fetch when navigating lessons.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, userId, revision])
  if (content) return <Study course={course} userId={userId} {...content} unit={unit}/>
  return error ? <div role="alert">{error} <button className="cr-plain" onClick={() => { setError(''); setRevision(v => v + 1) }}>{tr('Повторить', 'Retry')}</button></div> : <p role="status">{tr('Загружаем материалы…', 'Loading course materials…')}</p>
}

function CurrentPremium({ course, unit, userId }: { course: CourseId, unit?: string, userId?: number }) {
  const { english, tr } = useLearningLanguage()
  const { user, sessionUnavailable, refetch } = useAuth()
  const access = useAccess(course, userId)
  const { data } = access
  return <main className="cr" lang={english ? 'en' : 'ru'}>
    <div className="cr-language-bar cr-language-bar-narrow"><CourseLanguage/></div>
    <div className="cr-read">
      <nav className="cr-nav cr-between">
        <Link to={'/courses/' + course}><ArrowLeft size={18}/> {tr('К курсу', 'On course.')}</Link>
        {unit && <Link to={premiumPath(course)}>{tr('Недели 3-10', 'Weeks 3-10')}</Link>}
      </nav>
      {!userId && sessionUnavailable ? <p role="status">
        {tr('Связь с сервером прервалась. Проверка аккаунта повторится автоматически.', 'The server is temporarily unreachable. We will check your account again automatically.')}
        {' '}<button className="cr-plain" type="button" onClick={() => void refetch()}>{tr('Повторить проверку', 'Check again')}</button>
      </p> : data?.access && userId
        ? <PaidContent course={course} userId={userId} unit={unit} onForbidden={access.refresh}/>
        : usesPersonalAccessLabel(user) && !data
          ? access.error
            ? <p role="alert">{access.error} <button className="cr-plain" type="button" onClick={access.refresh}>{tr('Повторить', 'Retry')}</button></p>
            : <p role="status">{tr('Проверяем доступ к курсу…', 'Checking course access…')}</p>
          : <Checkout course={course} access={access} userId={userId}/>}
    </div>
  </main>
}

export default function PremiumPage() {
  const { tr } = useLearningLanguage()
  const { course, unit } = useParams<{ course: string, unit: string }>()
  const { user, loading } = useAuth()
  const valid = isPublicCourse(course as CourseId)
  usePageTitle(valid ? tr(courseName(course as CourseId), course === 'oss' ? 'Operating System Security' : 'Cryptography') + tr(' · Полный курс', ' • Complete course') : tr('Полный курс', 'Full course'))
  if (!valid) return <Navigate to="/" replace/>
  if (loading) return <main className="cr" role="status">{tr('Проверяем аккаунт…', 'Checking your account…')}</main>
  return <CurrentPremium key={course + ':' + (user?.id ?? 'guest')} course={course as CourseId} unit={unit} userId={user?.id}/>
}
