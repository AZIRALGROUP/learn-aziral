import { paidCryptoUnit } from './paidLegacy'
import { PremiumPanel } from '../premium/PremiumPage'
import { StudyCoach, StudyTrail } from '../StudyGuide'
import { GameSummary } from '../game/GameSummary'
import { oldUnit } from '../legacy'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleCheck, ListChecks, Minus, Plus } from 'lucide-react'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { useAuth } from '../../app/contexts/AuthContext'
import { base, blocks, guestKey, isUnit, lessons, missed, nextUnit, path, questions, readProgress, type Progress, type Save } from './course'
import type { Lesson } from '../lesson'
import { CourseProgress, mergeProgress } from './progress'
import { Lab } from './Lab'
import { labIds } from './labIds'
import { Recall } from './Recall'
import { Quiz } from './Quiz'
import '../course.css'

function Cipher() {
  const [shift, set] = useState(3)
  const word = 'LEARN'.split('')
  return <div className="cr-cipher" aria-label="Демонстрация шифра Цезаря">
    <div className="cr-between"><Link to={path('caesar')}>Шифр Цезаря <ChevronRight size={16}/></Link>
      <div className="cr-shift">
        <button aria-label="Уменьшить сдвиг" onClick={() => set((shift + 25) % 26)}><Minus size={17}/></button>
        <span>+{shift}</span>
        <button aria-label="Увеличить сдвиг" onClick={() => set((shift + 1) % 26)}><Plus size={17}/></button>
      </div>
    </div>
    <div className="cr-word">{word.map(c => <span key={c}>{c}</span>)}</div>
    <div className="cr-word cr-result" aria-live="polite">{word.map(c =>
      <span key={c}>{String.fromCharCode(65 + (c.charCodeAt(0) - 65 + shift) % 26)}</span>)}</div>
  </div>
}

function Contents({p,gameRefresh}: {p: Progress;gameRefresh:string}) {
  const [tests, setTests] = useState(false)
  const currentQuiz = blocks.find(b => b.id === p.unit)
  const resume = p.unit === 'review' ? missed(p).length > 0 :
    currentQuiz ? currentQuiz.questions.some(q => !(q.key in p.answers)) :
    p.unit && !p.done.includes(p.unit)
  const target = resume ? p.unit : nextUnit(p)
  const mistakes = missed(p).length
  const answered = Object.keys(p.answers).length
  const currentLesson=lessons.find(l=>l.id===target)
  const correct=questions.filter(q=>q.correct===p.answers[q.key]).length
  const milestones=[
    {label:'Неделя 1',skill:'Понимать ключи, биты и XOR',groups:blocks.slice(0,2)},
    {label:'Неделя 2',skill:'Шифровать и разгадывать сообщения',groups:blocks.slice(2)},
  ].map(({label,skill,groups})=>{
    const items=groups.flatMap(b=>b.lessons)
    const unfinished=items.find(l=>!p.done.includes(l.id))
    const quiz=groups.find(b=>b.questions.some(q=>!(q.key in p.answers)))
    return {label,skill,completed:items.filter(l=>p.done.includes(l.id)).length,total:items.length,href:path(unfinished?.id ?? quiz?.id ?? groups[0].id)}
  })
  const recommendation=mistakes ? {title:'Разбери ошибки',description:'Вернись к вопросам с ошибками и попробуй решить их без подсказок.',href:path('review'),action:'Тренировать слабые темы'} :
    currentLesson ? {title:currentLesson.title,description:'Разбери принцип, проведи эксперимент и попробуй решить задачу самостоятельно.',href:path(currentLesson.id),action:'К следующему уроку'} :
    target ? {title:'Закрепи пройденную тему',description:'Ответь без конспекта. Объяснения помогут увидеть, что стоит повторить.',href:path(target),action:'Открыть тест'} :
    {title:'От классики к современной защите',description:'Бесплатные задачи пройдены. Теперь разберись в AES, RSA, цифровых подписях и TLS.',href:base+'/premium',action:'Посмотреть недели 3-10'}

  return <div className="cr-overview">
    <section className="cr-top">
      <div>
        <p className="cr-label">10 недель · первые 2 бесплатно</p>
        <h1>Криптография</h1>
        <p>Шифруй и расшифровывай сообщения, исследуй алгоритмы в браузере, а затем разбирайся, как устроена защищённая связь.</p>
        <Link className="cr-btn" to={target ? path(target) : base+'/premium'}>{!target ? 'К неделям 3-10' : (p.unit || p.done.length || answered) ? 'Продолжить' : 'Начать курс'} <ArrowRight size={18}/></Link>
      </div>
      <Cipher/>
    </section>
    <div className="cr-game-slot"><GameSummary refreshKey={gameRefresh}/></div>
    <StudyTrail course="cryptography" milestones={milestones}/>
    <div className="cr-body">
      <div>
        <div className="cr-tabs">
          <button aria-pressed={!tests} onClick={() => setTests(false)}>Программа</button>
          <button aria-pressed={tests} onClick={() => setTests(true)}>Тесты <small>{blocks.length}</small></button>
          {!!mistakes && <Link to={path('review')}>Ошибки · {mistakes}</Link>}
        </div>
        {blocks.map((b,i) => {
          const score = b.questions.filter(q => q.correct === p.answers[q.key]).length
          const count = b.questions.filter(q => q.key in p.answers).length
          const completed = b.lessons.filter(l => p.done.includes(l.id)).length
          const focus = target === b.id || b.lessons.some(l => l.id === target)
          const quiz = <Link className="cr-row cr-test" to={path(b.id)}>
            <ListChecks size={20}/><span>{tests ? b.title : 'Тест по теме'}<small>{count === b.questions.length ? 'Верно ' + score + ' из ' + count : 'Вопросов ' + b.questions.length + (count ? ' · пройдено ' + count : '')}</small></span><ChevronRight size={18}/>
          </Link>
          return <div key={b.id}>
            {tests ? quiz : <details className="cr-section" open={focus || (!target && !i)}>
              <summary><span className="cr-order">{String(i+1).padStart(2,'0')}</span>
                <span><small>{b.period}</small>{b.title}</span>
                <small>{completed}/{b.lessons.length}</small><ChevronDown size={18}/>
              </summary>
              {b.lessons.map(l => <Link className="cr-row" key={l.id} to={path(l.id)}>
                {p.done.includes(l.id) ? <CircleCheck size={18} aria-label="Пройдено" className="cr-done"/> : <span className="cr-empty"/>}
                <span>{l.title}{labIds.has(l.id) && <small className="cr-lab-tag">Интерактивная лаборатория</small>}</span><ChevronRight size={17}/>
              </Link>)}
              {quiz}
            </details>}
          </div>
        })}
      </div>
      <aside>
        <StudyCoach recommendation={recommendation} completed={p.done.length} totalLessons={lessons.length} answered={answered} correct={correct} totalQuestions={questions.length}>
          {!!mistakes && <Link to={path('review')}>Повторить ошибки <ArrowRight size={16}/></Link>}
          <Link to={path('caesar')}>Практика шифрования <ArrowRight size={16}/></Link>
        </StudyCoach>
      </aside>
    </div>
    <PremiumPanel course="cryptography"/>
  </div>
}

function Reader({lesson:l, p, save}: {lesson:Lesson; p:Progress; save:Save}) {
  const b = blocks.find(block => block.lessons.includes(l))!
  const i = b.lessons.indexOf(l)
  const next = b.lessons[i+1]
  const done = p.done.includes(l.id)
  const finish = () => { if (!done) save({...p, done:[...p.done,l.id]}) }
  return <article className="cr-paper">
    <div className="cr-between"><p className="cr-label">{'Неделя ' + l.week} · <span lang="en">{l.term}</span></p><small>Урок {lessons.indexOf(l) + 1} из {lessons.length}</small></div>
    <progress aria-label="Пройдено уроков" value={p.done.length} max={lessons.length}/>
    <h1>{l.title}</h1>
    <p className="cr-intro">{l.intro}</p>
    <ol>{l.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <pre>{l.example}</pre>
    <Lab id={l.id}/>
    <Recall lesson={l}/>
    <h2>Как объяснить на английском</h2>
    <p lang="en">{l.english}</p>
    <div className="cr-actions">
      <Link className="cr-btn" to={path(next?.id ?? b.id)} onClick={finish}>
        {next ? done ? 'Следующий урок' : 'Завершить и продолжить' : done ? 'Перейти к тесту' : 'Завершить и перейти к тесту'} <ArrowRight size={17}/>
      </Link>
      {done ? <span className="cr-done"><Check size={16}/> Пройдено</span> :
        <button className="cr-plain" onClick={finish}>Отметить пройденным</button>}
    </div>
  </article>
}

function Course({userId,sessionUnavailable}:{userId?:number;sessionUnavailable:boolean}) {
  const [store] = useState(() => new CourseProgress(userId))
  const { progress:p, phase, refresh, temporary } = useSyncExternalStore(store.subscribe, store.get)
  const [guest] = useState(() => readProgress(guestKey))
  const save = store.save
  const loading = phase === 'loading'
  const canImport = userId && !loading && (
    guest.done.some(id => !p.done.includes(id)) ||
    Object.keys(guest.answers).some(key => !(key in p.answers)) ||
    (guest.unit && !p.unit && !p.done.length && !Object.keys(p.answers).length)
  )
  const navigate = useNavigate()
  const {unit} = useParams()
  const lesson = lessons.find(l => l.id === unit)
  const block = blocks.find(b => b.id === unit)
  const title = lesson?.title || block?.title || (unit === 'review' ? 'Повторение ошибок' : 'Криптография')
  usePageTitle(title, {description:lesson?.intro || 'Курс криптографии с практикой, примерами на Python и тестами по каждой теме.'})
  useEffect(() => {
    if (!userId) return
    const pull = () => {
      if (document.visibilityState !== 'hidden') store.reload()
    }
    if (store.get().phase === 'loading' || !unit) store.reload()
    window.addEventListener('online', pull)
    window.addEventListener('focus', pull)
    document.addEventListener('visibilitychange', pull)
    const timer = window.setInterval(() => {
      if (!unit || store.get().phase === 'offline') pull()
    }, 30000)
    return () => {
      window.removeEventListener('online', pull)
      window.removeEventListener('focus', pull)
      document.removeEventListener('visibilitychange', pull)
      window.clearInterval(timer)
    }
  }, [store, userId, unit])

  useEffect(() => {
    if (!loading && unit && isUnit(unit)) store.save({...store.get().progress, unit})
  }, [unit, store, loading])
  if (loading) return <main className="cr" role="status">Загружаем прогресс…</main>
  if (oldUnit(unit)) return <Navigate to={'/courses/oss/' + unit} replace/>
  const paidUnit=paidCryptoUnit(unit)
  if (paidUnit) return <Navigate to={base+'/premium/'+paidUnit} replace/>
  if (unit && !lesson && !block && unit !== 'review') return <Navigate to={base} replace/>
  const gameRefresh=phase+':'+p.done.length+':'+JSON.stringify(p.answers)
  return <main className="cr" lang="ru">
    <div className={'cr-sync' + (unit ? ' cr-sync-narrow' : '')}>
      {phase === 'guest' && sessionUnavailable && <span role="status">Аккаунт временно недоступен. Прогресс сохраняется на этом устройстве. <button onClick={() => window.location.reload()}>Повторить проверку</button></span>}
      {phase === 'guest' && !sessionUnavailable && <span>Гостевой режим · <a href={(import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com') + '/login?redirect=' + encodeURIComponent(window.location.href)}>Войти для синхронизации</a></span>}
      {phase === 'saved' && <span><Check size={15}/> Сохранено в аккаунте</span>}
      {phase === 'saving' && <span>Сохраняем…</span>}
      {phase === 'offline' && <span role="alert">Нет связи с сервером. <button onClick={store.reload}>Повторить</button></span>}
      {phase === 'expired' && <span role="alert">Сеанс изменился. <button onClick={() => window.location.reload()}>Обновить страницу</button></span>}
      {temporary && phase !== 'saved' && <span role="alert">Браузер не разрешил локальное сохранение.</span>}
      {canImport && <button onClick={() => save(mergeProgress(p,guest))}>Перенести гостевой прогресс с этого устройства</button>}
    </div>
    {!unit ? <Contents p={p} gameRefresh={gameRefresh}/> : <div className="cr-read">
      <div className="cr-between cr-nav">
        <Link to={base}><ArrowLeft size={17}/> Программа</Link>
        <select aria-label="Перейти к уроку или тесту" value={unit} onChange={e => navigate(path(e.target.value))}>
          {unit === 'review' && <option value="review">Повторение ошибок</option>}
          {blocks.map(b => <optgroup key={b.id} label={b.title}>
            {b.lessons.map(l => <option key={l.id} value={l.id}>{p.done.includes(l.id) ? '✓ ' : ''}{l.title}</option>)}
            <option value={b.id}>Тест · {b.title}</option>
          </optgroup>)}
        </select>
      </div>
      {userId && <div className="cr-game-slot"><GameSummary compact refreshKey={gameRefresh}/></div>}
      {lesson ? <Reader key={unit} lesson={lesson} p={p} save={save}/> : <Quiz key={unit + '-' + refresh} block={block} progress={p} save={save}/>}
    </div>}
  </main>
}

export default function CryptographyPage() {
  const {user, loading, sessionUnavailable} = useAuth()
  if (loading) return <main className="cr" role="status">Открываем курс…</main>
  return <Course key={user?.id ?? 'guest'} userId={user?.id} sessionUnavailable={sessionUnavailable}/>
}
