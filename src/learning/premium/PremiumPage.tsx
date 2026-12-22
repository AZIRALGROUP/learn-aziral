import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, ChevronDown, ChevronRight, ListChecks, Lock, RotateCw, X } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { isPublicCourse } from '../publicCourses'
import { ApiError, courseName, money, normalizePhone, paidApi, premiumPath, statusLabel, type Access, type CourseId, type Lesson, type Week } from './api'
import { PremiumProgress, type Question } from './progress'
import { premiumPreviews } from './preview'
import { outcomes } from './outcomes'
import { GameSummary } from '../game/GameSummary'
import '../course.css'
import './premium.css'

const MAIN_SITE = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com'
const login = (course: CourseId) => MAIN_SITE + '/login?redirect=' + encodeURIComponent(window.location.origin + premiumPath(course))

function useAccess(course: CourseId, userId?: number) {
  const [state, setState] = useState<{ data?: Access, error?: string }>({})
  const [busy, setBusy] = useState(false)
  const refresh = useCallback(async (signal?: AbortSignal) => {
    if (!userId) return
    setBusy(true)
    try {
      const data = await paidApi<Access>(course, 'GET', undefined, signal)
      if (!signal?.aborted) setState({ data })
    } catch (e) {
      if (!signal?.aborted) setState({ error: e instanceof Error ? e.message : 'Не удалось проверить доступ' })
    } finally {
      if (!signal?.aborted) setBusy(false)
    }
  }, [course, userId])
  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    const update = () => { if (document.visibilityState === 'visible') void refresh(controller.signal) }
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    const timer = window.setInterval(update, 30000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [refresh])
  return {
    ...state, busy,
    refresh: () => refresh(),
    accept: (data: Access) => setState({ data }),
  }
}

function PreviewWeeks({ course, unlocked }: { course: CourseId, unlocked: boolean }) {
  return <div className="premium-weeks">
    {premiumPreviews[course].map(week => <details className="cr-section" key={week.week}>
      <summary>
        <span className="cr-order">{String(week.week).padStart(2, '0')}</span>
        <span><small>Неделя {week.week}</small>{week.title}</span>
        <small>{week.lessons.length} ур.</small>
        {!unlocked && <Lock size={16} className="premium-lock"/>}
        <ChevronDown size={18}/>
      </summary>
      <p className="premium-week-goal"><strong>Навык недели</strong> {outcomes[course].weeks[week.week - 3]}</p>
      {week.lessons.map(lesson => <Link key={lesson.id} to={premiumPath(course, lesson.id)} className="cr-row">
        {unlocked ? <BookOpen size={17}/> : <Lock size={16}/>}
        <span>{lesson.title}<small>Вопросов для проверки · {lesson.questionCount}</small></span><ChevronRight size={16}/>
      </Link>)}
    </details>)}
  </div>
}

function courseStats(course: CourseId) {
  const lessons = premiumPreviews[course].flatMap(week => week.lessons)
  return { lessons: lessons.length, questions: lessons.reduce((n, l) => n + l.questionCount, 0) }
}

function CourseBenefits({ course }: { course: CourseId }) {
  const { lessons, questions } = courseStats(course)
  return <div className="premium-benefits">
    <div className="premium-numbers">
      <div><strong>8</strong><span>недель обучения</span></div>
      <div><strong>{lessons}</strong><span>уроков и заданий</span></div>
      <div><strong>{questions}</strong><span>вопросов с разбором</span></div>
    </div>
    <h3>Чему научишься</h3>
    <ul>{outcomes[course].highlights.map(text => <li key={text}><CircleCheck size={19}/><span>{text}</span></li>)}</ul>
    <p>В каждом уроке - пример, задача для самостоятельного решения, объяснение на английском и тест с обратной связью. Прогресс сохраняется в аккаунте.</p>
  </div>
}

function Panel({ course, userId }: { course: CourseId, userId?: number }) {
  const { data } = useAccess(course, userId)
  return <section className="premium-panel">
    <div className="premium-offer">
      <div>
        <span className="cr-label">Продолжение курса</span>
        <h2>Недели 3-10</h2>
        <p>{outcomes[course].goal}</p>
        {data?.access ? <span className="cr-done"><Check size={16}/> Полный доступ открыт</span> : <span className="premium-price">{money(data?.price ?? 1990)} <small>за весь курс, один платёж</small></span>}
      </div>
      <Link className="cr-btn" to={premiumPath(course)}>
        {data?.access ? 'Продолжить недели 3-10' : data?.order && data.order.status !== 'cancelled' ? 'Проверить заявку' : data?.salesEnabled ? 'Открыть полный курс' : 'Посмотреть полный курс'} <ArrowRight size={17}/>
      </Link>
    </div>
    <CourseBenefits course={course}/>
    <PreviewWeeks course={course} unlocked={data?.access === true}/>
  </section>
}

export function PremiumPanel({ course }: { course: CourseId }) {
  const { user } = useAuth()
  return <Panel key={course + ':' + (user?.id ?? 'guest')} course={course} userId={user?.id}/>
}

function Checkout({ course, access, userId }: { course: CourseId, access: ReturnType<typeof useAccess>, userId?: number }) {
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
      setFormError('Укажите номер телефона в формате +7 7XX XXX XX XX')
      return
    }
    setFormError('')
    setSubmitting(true)
    try { accept(await paidApi<Access>(course + '/order', 'POST', { phone: normalized })) }
    catch (e) { setFormError(e instanceof Error ? e.message : 'Не удалось отправить заявку') }
    finally { setSubmitting(false) }
  }

  return <article className="cr-paper">
    <p className="cr-label">{courseName(course)} · недели 3-10</p>
    <h1>Полный курс</h1>
    <p className="cr-intro">{outcomes[course].goal}</p>
    <div className="premium-total">
      <p className="premium-price">{money(data?.price ?? 1990)}</p>
      <p>Один платёж за все оставшиеся 8 недель. Доступ в одном аккаунте на телефоне и компьютере.</p>
    </div>
    <CourseBenefits course={course}/>
    {userId && error && <p role="alert">{error} <button className="cr-plain" type="button" onClick={refresh}>Повторить</button></p>}
    {!userId ? <>
      <p>Войдите в аккаунт AZIRAL, чтобы проверить доступность покупки и сохранить доступ на всех устройствах.</p>
      <a className="cr-btn" href={login(course)}>Войти <ArrowRight size={17}/></a>
    </> : !data ? (error ? null : <p role="status">Проверяем доступ к курсу…</p>) : activeOrder ? (
      <div className="premium-checkout">
        <h2>{statusLabel[order.status]}</h2>
        <p>Номер для счёта {order.phone} · {money(order.price)}</p>
        {order.status === 'requested' && <p>Администратор выставит счёт в Halyk Onlinebank. Оплачивайте только после получения счёта.</p>}
        {order.status === 'invoiced' && <p>Откройте Halyk, затем «Платежи» и «Выставленные счета». Оплатите счёт на {money(order.price)}. Доступ откроется после подтверждения поступления администратором.</p>}
        {order.status === 'paid' && <p>Оплата подтверждена. Обновите доступ к курсу.</p>}
        <button className="cr-btn cr-light" type="button" disabled={busy} onClick={refresh}><RotateCw size={16}/> {busy ? 'Проверяем…' : 'Проверить статус'}</button>
      </div>
    ) : !data.salesEnabled ? (
      <div className="premium-checkout">
        <h2>Подключаем оплату Halyk QR</h2>
        <p>Сейчас можно изучать бесплатные уроки. Оформление покупки откроется после подключения банка.</p>
        <Link className="cr-btn" to={'/courses/' + course}>Продолжить бесплатно <ArrowRight size={17}/></Link>
        <button className="cr-plain" disabled={busy} onClick={refresh}><RotateCw size={16}/> Проверить доступность</button>
      </div>
    ) : (
      <form className="premium-checkout" onSubmit={submit}>
        {order?.status === 'cancelled' && <p>Предыдущая заявка отменена. Можно оформить новую.</p>}
        <h2>Получить счёт Halyk</h2>
        <p>Оставьте телефон, привязанный к Halyk. Администратор выставит счёт через Onlinebank, проверит оплату и откроет курс.</p>
        <label className="premium-field">Телефон
          <input value={phone} onChange={event => setPhone(event.target.value)} type="tel" autoComplete="tel" placeholder="+7 7XX XXX XX XX" required maxLength={30}/>
        </label>
        {formError && <p role="alert">{formError}</p>}
        <button className="cr-btn" disabled={submitting} type="submit">{submitting ? 'Отправляем…' : 'Оформить заявку на счёт'} <ArrowRight size={17}/></button>
      </form>
    )}
    <h2>Что внутри полного курса</h2>
    <PreviewWeeks course={course} unlocked={false}/>
  </article>
}

function CourseOverview({ course, weeks, store, week }: { course: CourseId, weeks: Week[], store: PremiumProgress, week?: string }) {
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
    <div className="cr-between"><span className="cr-label">Полный доступ</span><span className="cr-done"><Check size={15}/> Открыт</span></div>
    <h1>Недели 3-10</h1>
    <div className="premium-mastery">
      <div><div className="cr-between"><span>Пройдено уроков</span><strong>{p.done.length}/{lessons.length}</strong></div><progress value={p.done.length} max={lessons.length || 1} aria-label="Пройденные уроки"/></div>
      <div><div className="cr-between"><span>Верные ответы</span><strong>{right}/{questions.length}</strong></div><progress value={right} max={questions.length || 1} aria-label="Верные ответы"/></div>
      <div className="premium-mastered"><CircleCheck size={21}/><span>Освоено недель <strong>{mastered}/{weeks.length}</strong><small>Для зачёта недели нужны все уроки и верные ответы</small></span></div>
    </div>
    <div className="premium-next">
      <span className="cr-label">{targetWeek ? 'Неделя ' + targetWeek.week : target === 'review' ? 'Закрепление' : 'Программа курса'}</span>
      <h2>{target === 'review' ? 'Разбери оставшиеся ошибки' : targetLesson ? (target?.startsWith('quiz-') ? 'Тест · ' : '') + targetLesson.title : 'Все уроки и тесты пройдены!'}</h2>
      <div className="premium-inline-actions">
        <Link className="cr-btn" to={premiumPath(course, target || lessons[0]?.id)}>{target ? (started ? 'Продолжить' : 'Начать обучение') : 'Повторить уроки'} <ArrowRight size={17}/></Link>
        {!!errors.length && target !== 'review' && <Link className="cr-plain" to={premiumPath(course, 'review')}>Ошибки · {errors.length}</Link>}
      </div>
    </div>
    <h2>Программа</h2>
    {weeks.map(w => <details className="cr-section" key={w.week} open={week === 'week' + w.week || (!week && !!target && w.lessons.some(l => target === l.id || target === 'quiz-' + l.id))}>
      <summary><span className="cr-order">{String(w.week).padStart(2, '0')}</span><span><small>Неделя {w.week}</small>{w.title}</span><small>{w.lessons.filter(l => p.done.includes(l.id)).length}/{w.lessons.length}</small><ChevronDown size={18}/></summary>
      <p className="premium-week-goal"><strong>Навык недели</strong> {outcomes[course].weeks[w.week - 3]}</p>
      {w.lessons.map(lesson => <div key={lesson.id}>
        <Link to={premiumPath(course, lesson.id)} className="cr-row">{p.done.includes(lesson.id) ? <CircleCheck size={18} className="cr-done"/> : <span className="cr-empty"/>}<span>{lesson.title}</span><ChevronRight size={16}/></Link>
        <Link to={premiumPath(course, 'quiz-' + lesson.id)} className="cr-row cr-test"><ListChecks size={16}/><span>Тест <small>{lesson.questions.filter((_, i) => lesson.id + '-' + i in p.answers).length}/{lesson.questions.length} ответов</small></span><ChevronRight size={16}/></Link>
      </div>)}
    </details>)}
  </article>
}

function ReadLesson({ course, lesson, store }: { course: CourseId, lesson: Lesson, store: PremiumProgress }) {
  const { progress } = useSyncExternalStore(store.subscribe, store.get)
  const [draft, setDraft] = useState('')
  const done = progress.done.includes(lesson.id)
  const position = store.spec.lessons.indexOf(lesson) + 1
  const week = premiumPreviews[course].find(w => w.lessons.some(l => l.id === lesson.id))
  function finish() {
    if (!done) store.save({ ...store.get().progress, done: [...store.get().progress.done, lesson.id] })
  }
  return <article className="cr-paper">
    <div className="cr-between"><span className="cr-label">{week && 'Неделя ' + week.week}</span><span className="premium-position">Урок {position}/{store.spec.lessons.length}</span></div>
    <h1>{lesson.title}</h1>
    <p className="cr-intro">{lesson.intro}</p>
    <ol>{lesson.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
    <pre>{lesson.example}</pre>
    <section className="premium-recall">
      <h2>Практика</h2>
      <p className="premium-preserve">{lesson.practice}</p>
      <label htmlFor="premium-recall-draft">Сформулируй решение своими словами</label>
      <textarea id="premium-recall-draft" value={draft} onChange={e => setDraft(e.target.value)} rows={4} placeholder="Как бы ты решил эту задачу?"/>
      <small>Можно ответить вслух или использовать черновик. Черновик доступен в этом уроке до выхода.</small>
      <details className="cr-review"><summary>Показать решение</summary>
        <p className="premium-preserve">{lesson.solution}</p>
        <p className="premium-position">Сравни ответы. Какие детали стоит запомнить?</p>
      </details>
    </section>
    <h2>Как объяснить на английском</h2>
    <p>Попробуй объяснить идею без конспекта, затем сверься с примером.</p>
    <details className="cr-review"><summary>Сверить ответ на английском</summary><p lang="en">{lesson.english}</p></details>
    <div className="cr-actions">
      <Link className="cr-btn" to={premiumPath(course, 'quiz-' + lesson.id)} onClick={finish}>{done ? 'Перейти к тесту' : 'Завершить урок и перейти к тесту'} <ArrowRight size={17}/></Link>
      {done ? <span className="cr-done"><Check size={16}/> Пройдено</span> : <button className="cr-plain" onClick={finish}>Отметить пройденным</button>}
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
  const { progress } = useSyncExternalStore(store.subscribe, store.get)
  const all = store.spec.questions.filter(q => !lesson || q.lesson.id === lesson.id)
  const wrong = (q: typeof all[number]) => q.key in progress.answers && progress.answers[q.key] !== q.correct
  const [queue, setQueue] = useState(() => lesson ? all.filter(q => !(q.key in progress.answers)) : all.filter(wrong))
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [orders, setOrders] = useState(() => optionOrder(all))
  const q = queue[index]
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
    <p className="cr-label">{lesson?.title ?? 'Повторение ошибок'}</p>
    <div className="premium-result">
      <div className="premium-score">{result.length ? <>{Math.round(score / result.length * 100)}<small>%</small></> : <CircleCheck size={34}/>}</div>
      <div><h1>{result.length ? `Верно ${score} из ${result.length}` : 'Ошибок пока нет'}</h1>
        <p>{errors.length ? 'Разбери вопросы, где ошибся, и попробуй снова.' : 'Отлично! Все ответы верны. Можно продолжать обучение.'}</p>
      </div>
    </div>
    <div className="cr-actions">
      {!!errors.length && <button className="cr-btn" onClick={() => reset(true)}>Повторить ошибки · {errors.length} <RotateCw size={16}/></button>}
      {lesson && <button className="cr-btn cr-light" onClick={() => reset(false)}>Пройти заново</button>}
      {nextUnit && nextUnit !== 'review' && <Link className={errors.length ? 'cr-plain' : 'cr-btn'} to={premiumPath(course, nextUnit)}>Продолжить курс <ArrowRight size={16}/></Link>}
      <Link className="cr-plain" to={premiumPath(course)}>К программе <ArrowRight size={16}/></Link>
    </div>
    {result.map(item => <details className="cr-review" key={item.key} open={wrong(item)}>
      <summary>{progress.answers[item.key] === item.correct ? 'Верно' : 'Ошибка'} · {item.ask}</summary>
      {wrong(item) && <p>Твой ответ - {item.options[progress.answers[item.key]]}</p>}
      <p><strong>Верный ответ - {item.options[item.correct]}</strong></p>
      <p>{item.why}</p>
      <Link to={premiumPath(course, item.lesson.id)}>{item.lesson.title}</Link>
    </details>)}
  </article>
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{lesson?.title ?? 'Повторение ошибок'}</span><span>{index + 1} / {queue.length}</span></div>
    {lesson && queue.length !== all.length && <p className="premium-position">Вопросы в этой попытке · {queue.length} из {all.length}</p>}
    <progress value={index + Number(choice !== null)} max={queue.length} aria-label="Ответы на вопросы"/>
    <h1 className="cr-question">{q.ask}</h1>
    <div className="cr-choices">
      {orders.get(q.key)?.map((n, position) => {
        const right = choice !== null && n === q.correct
        const wrongChoice = choice === n && !right
        return <button key={n} disabled={choice !== null} className={right ? 'right' : wrongChoice ? 'wrong' : ''} onClick={() => answer(n)}>
          <span>{String.fromCharCode(65 + position)}</span>{q.options[n]}{right && <Check size={18} aria-label="Верный ответ"/>}{wrongChoice && <X size={18} aria-label="Ошибка"/>}
        </button>
      })}
    </div>
    {choice !== null && <div className={'premium-feedback ' + (choice === q.correct ? 'premium-feedback-correct' : 'premium-feedback-wrong')}>
      <div role="status">
      <p><strong>{choice === q.correct ? 'Верно. ' : 'Правильный ответ - ' + q.options[q.correct] + '. '}</strong>{q.why}</p>
      </div>
      <button className="cr-btn" onClick={() => { setChoice(null); setIndex(index + 1); window.scrollTo(0, 0) }}>
        {index + 1 === queue.length ? 'Результаты' : 'Следующий вопрос'} <ArrowRight size={17}/>
      </button>
    </div>}
  </article>
}

function Study({ course, userId, weeks, unit }: { course: CourseId, userId: number, weeks: Week[], unit?: string }) {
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
  if (phase === 'loading') return <p role="status">Загружаем прогресс…</p>
  if (phase === 'expired') return <article className="cr-paper"><h1>Проверьте доступ</h1><p>Сеанс завершён или доступ изменился.</p><a className="cr-btn" href={premiumPath(course)}>Обновить страницу</a></article>
  return <>
    <div className="cr-sync cr-sync-narrow">
      {phase === 'saved' && <span><Check size={15}/> Сохранено в аккаунте</span>}
      {phase === 'saving' && <span>Сохраняем прогресс…</span>}
      {phase === 'offline' && <span role="alert">Нет связи. <button onClick={store.reload}>Повторить</button></span>}
      {temporary && phase !== 'saved' && <span role="alert">Не удалось сохранить копию в этом браузере.</span>}
    </div>
    <div className="cr-game-slot"><GameSummary compact={!!(lesson || quizLesson || unit === 'review')} refreshKey={phase+':'+progress.done.length+':'+JSON.stringify(progress.answers)}/></div>
    {lesson ? <ReadLesson key={lesson.id} course={course} lesson={lesson} store={store}/>
      : quizLesson || unit === 'review' ? <Quiz key={(unit || '') + ':' + refresh} course={course} lesson={quizLesson} store={store}/>
        : <CourseOverview course={course} weeks={weeks} store={store} week={unit}/>}
  </>
}

function PaidContent({ course, userId, unit, onForbidden }: { course: CourseId, userId: number, unit?: string, onForbidden: () => Promise<void> }) {
  const [weeks, setWeeks] = useState<Week[]>()
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    paidApi<{ weeks: Week[] }>(course + '/content', 'GET', undefined, controller.signal).then(data => {
      if (!controller.signal.aborted) {
        if (!Array.isArray(data.weeks) || !data.weeks.length) throw new Error('Материалы курса пока недоступны')
        setWeeks(data.weeks)
      }
    }).catch(e => {
      if (!controller.signal.aborted) {
        setWeeks(undefined)
        setError(e instanceof Error ? e.message : 'Не удалось загрузить материалы')
        if (e instanceof ApiError && [401, 403].includes(e.status)) void onForbidden()
      }
    })
    return () => controller.abort()
    // The content belongs to this keyed account/course. Do not re-fetch when navigating lessons.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, userId, revision])
  if (weeks) return <Study course={course} userId={userId} weeks={weeks} unit={unit}/>
  return error ? <div role="alert">{error} <button className="cr-plain" onClick={() => { setError(''); setRevision(v => v + 1) }}>Повторить</button></div> : <p role="status">Загружаем материалы…</p>
}

function CurrentPremium({ course, unit, userId }: { course: CourseId, unit?: string, userId?: number }) {
  const access = useAccess(course, userId)
  const { data } = access
  return <main className="cr">
    <div className="cr-read">
      <nav className="cr-nav cr-between">
        <Link to={'/courses/' + course}><ArrowLeft size={18}/> К курсу</Link>
        {unit && <Link to={premiumPath(course)}>Недели 3-10</Link>}
      </nav>
      {data?.access && userId
        ? <PaidContent course={course} userId={userId} unit={unit} onForbidden={access.refresh}/>
        : <Checkout course={course} access={access} userId={userId}/>}
    </div>
  </main>
}

export default function PremiumPage() {
  const { course, unit } = useParams<{ course: string, unit: string }>()
  const { user, loading } = useAuth()
  const valid = isPublicCourse(course as CourseId)
  usePageTitle(valid ? courseName(course as CourseId) + ' · Полный курс' : 'Полный курс')
  if (!valid) return <Navigate to="/" replace/>
  if (loading) return <main className="cr" role="status">Проверяем аккаунт…</main>
  return <CurrentPremium key={course + ':' + (user?.id ?? 'guest')} course={course as CourseId} unit={unit} userId={user?.id}/>
}
