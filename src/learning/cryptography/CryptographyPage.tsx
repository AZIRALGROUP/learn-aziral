import { CourseLanguage } from '../CourseLanguage'
import { useLearningLanguage } from '../language'
import { englishBlockTitle, englishLesson } from './english'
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
  const {tr} = useLearningLanguage()
  const [shift, set] = useState(3)
  const word = 'LEARN'.split('')
  return <div className="cr-cipher" aria-label={tr('Демонстрация шифра Цезаря', 'Caesar cipher demonstration')}>
    <div className="cr-between"><Link to={path('caesar')}>{tr('Шифр Цезаря', 'Caesar cipher')} <ChevronRight size={16}/></Link>
      <div className="cr-shift">
        <button aria-label={tr('Уменьшить сдвиг', 'Decrease shift')} onClick={() => set((shift + 25) % 26)}><Minus size={17}/></button>
        <span>+{shift}</span>
        <button aria-label={tr('Увеличить сдвиг', 'Increase shift')} onClick={() => set((shift + 1) % 26)}><Plus size={17}/></button>
      </div>
    </div>
    <div className="cr-word">{word.map(c => <span key={c}>{c}</span>)}</div>
    <div className="cr-word cr-result" aria-live="polite">{word.map(c =>
      <span key={c}>{String.fromCharCode(65 + (c.charCodeAt(0) - 65 + shift) % 26)}</span>)}</div>
  </div>
}

function Contents({p,gameRefresh}: {p: Progress;gameRefresh:string}) {
  const {english, tr} = useLearningLanguage()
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
    {label:tr('Неделя 1', 'Week 1'),skill:tr('Понимать ключи, биты и XOR', 'Understand keys, bits and XOR'),groups:blocks.slice(0,2)},
    {label:tr('Неделя 2', 'Week 2'),skill:tr('Шифровать и разгадывать сообщения', 'Encrypt and decrypt messages'),groups:blocks.slice(2)},
  ].map(({label,skill,groups})=>{
    const items=groups.flatMap(b=>b.lessons)
    const unfinished=items.find(l=>!p.done.includes(l.id))
    const quiz=groups.find(b=>b.questions.some(q=>!(q.key in p.answers)))
    return {label,skill,completed:items.filter(l=>p.done.includes(l.id)).length,total:items.length,href:path(unfinished?.id ?? quiz?.id ?? groups[0].id)}
  })
  const recommendation=mistakes ? {title:tr('Разбери ошибки', 'Review your mistakes'),description:tr('Вернись к вопросам с ошибками и попробуй решить их без подсказок.', 'Try the questions you missed again, without hints.'),href:path('review'),action:tr('Тренировать слабые темы', 'Practice difficult topics')} :
    currentLesson ? {title:english ? englishLesson(currentLesson).title : currentLesson.title,description:tr('Разбери принцип, проведи эксперимент и попробуй решить задачу самостоятельно.', 'Explore the idea, run an experiment and try an exercise on your own.'),href:path(currentLesson.id),action:tr('К следующему уроку', 'Go to the next lesson')} :
    target ? {title:tr('Закрепи пройденную тему', 'Practice this topic'),description:tr('Ответь без конспекта. Объяснения помогут увидеть, что стоит повторить.', 'Answer without your notes. Use the explanations to see what you need to review.'),href:path(target),action:tr('Открыть тест', 'Open the quiz')} :
    {title:tr('От классики к современной защите', 'From classical ciphers to modern security'),description:tr('Бесплатные задачи пройдены. Теперь разберись в AES, RSA, цифровых подписях и TLS.', 'You finished the free exercises. Next, explore AES, RSA, digital signatures and TLS.'),href:base+'/premium',action:tr('Посмотреть недели 3-10', 'Explore weeks 3-10')}

  return <div className="cr-overview">
    <section className="cr-top">
      <div>
        <p className="cr-label">{tr('10 недель · первые 2 бесплатно', '10 weeks · first 2 free')}</p>
        <h1>{tr('Криптография', 'Cryptography')}</h1>
        <p>{tr('Шифруй и расшифровывай сообщения, исследуй алгоритмы в браузере, а затем разбирайся, как устроена защищённая связь.', 'Encrypt and decrypt messages, experiment with algorithms in your browser, and explore how secure communication works.')}</p>
        <Link className="cr-btn" to={target ? path(target) : base+'/premium'}>{!target ? tr('К неделям 3-10', 'Go to weeks 3-10') : (p.unit || p.done.length || answered) ? tr('Продолжить', 'Continue') : tr('Начать курс', 'Start course')} <ArrowRight size={18}/></Link>
      </div>
      <Cipher/>
    </section>
    <div className="cr-game-slot"><GameSummary refreshKey={gameRefresh}/></div>
    <StudyTrail course="cryptography" milestones={milestones}/>
    <div className="cr-body">
      <div>
        <div className="cr-tabs">
          <button aria-pressed={!tests} onClick={() => setTests(false)}>{tr('Программа', 'Syllabus')}</button>
          <button aria-pressed={tests} onClick={() => setTests(true)}>{tr('Тесты', 'Quizzes')} <small>{blocks.length}</small></button>
          {!!mistakes && <Link to={path('review')}>{tr('Ошибки · ', 'Mistakes · ')}{mistakes}</Link>}
        </div>
        {blocks.map((b,i) => {
          const score = b.questions.filter(q => q.correct === p.answers[q.key]).length
          const count = b.questions.filter(q => q.key in p.answers).length
          const completed = b.lessons.filter(l => p.done.includes(l.id)).length
          const focus = target === b.id || b.lessons.some(l => l.id === target)
          const quiz = <Link className="cr-row cr-test" to={path(b.id)}>
            <ListChecks size={20}/><span>{tests ? (english ? englishBlockTitle(b) : b.title) : tr('Тест по теме', 'Topic quiz')}<small>{count === b.questions.length ? tr('Верно ', 'Correct: ') + score + tr(' из ', ' out of ') + count : tr('Вопросов ', 'Questions: ') + b.questions.length + (count ? tr(' · пройдено ', ' · answered: ') + count : '')}</small></span><ChevronRight size={18}/>
          </Link>
          return <div key={b.id}>
            {tests ? quiz : <details className="cr-section" open={focus || (!target && !i)}>
              <summary><span className="cr-order">{String(i+1).padStart(2,'0')}</span>
                <span><small>{english ? (i < 2 ? 'Week 1' : 'Week 2') : b.period}</small>{english ? englishBlockTitle(b) : b.title}</span>
                <small>{completed}/{b.lessons.length}</small><ChevronDown size={18}/>
              </summary>
              {b.lessons.map(l => <Link className="cr-row" key={l.id} to={path(l.id)}>
                {p.done.includes(l.id) ? <CircleCheck size={18} aria-label={tr('Пройдено', 'Completed')} className="cr-done"/> : <span className="cr-empty"/>}
                <span>{english ? englishLesson(l).title : l.title}{labIds.has(l.id) && <small className="cr-lab-tag">{tr('Интерактивная лаборатория', 'Interactive lab')}</small>}</span><ChevronRight size={17}/>
              </Link>)}
              {quiz}
            </details>}
          </div>
        })}
      </div>
      <aside>
        <StudyCoach recommendation={recommendation} completed={p.done.length} totalLessons={lessons.length} answered={answered} correct={correct} totalQuestions={questions.length}>
          {!!mistakes && <Link to={path('review')}>{tr('Повторить ошибки', 'Review mistakes')} <ArrowRight size={16}/></Link>}
          <Link to={path('caesar')}>{tr('Практика шифрования', 'Encryption practice')} <ArrowRight size={16}/></Link>
        </StudyCoach>
      </aside>
    </div>
    <PremiumPanel course="cryptography"/>
  </div>
}

function Reader({lesson, p, save}: {lesson:Lesson; p:Progress; save:Save}) {
  const {english, tr} = useLearningLanguage()
  const l = english ? englishLesson(lesson) : lesson
  const b = blocks.find(block => block.lessons.includes(lesson))!
  const i = b.lessons.indexOf(lesson)
  const next = b.lessons[i+1]
  const done = p.done.includes(l.id)
  const finish = () => { if (!done) save({...p, done:[...p.done,l.id]}) }
  return <article className="cr-paper">
    <div className="cr-between"><p className="cr-label">{tr('Неделя ', 'Week ') + l.week} · <span lang="en">{l.term}</span></p><small>{tr('Урок', 'Lesson')} {lessons.indexOf(lesson) + 1} {tr('из', 'of')} {lessons.length}</small></div>
    <progress aria-label={tr('Пройдено уроков', 'Lessons completed')} value={p.done.length} max={lessons.length}/>
    <h1>{l.title}</h1>
    <p className="cr-intro">{l.intro}</p>
    <ol>{l.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <pre>{l.example}</pre>
    <Lab id={l.id}/>
    <Recall lesson={l}/>
    <h2>{tr('Как объяснить на английском', 'Key takeaway')}</h2>
    <p lang="en">{l.english}</p>
    <div className="cr-actions">
      <Link className="cr-btn" to={path(next?.id ?? b.id)} onClick={finish}>
        {next ? done ? tr('Следующий урок', 'Next lesson') : tr('Завершить и продолжить', 'Complete and continue') : done ? tr('Перейти к тесту', 'Go to the quiz') : tr('Завершить и перейти к тесту', 'Complete and take the quiz')} <ArrowRight size={17}/>
      </Link>
      {done ? <span className="cr-done"><Check size={16}/> {tr('Пройдено', 'Completed')}</span> :
        <button className="cr-plain" onClick={finish}>{tr('Отметить пройденным', 'Mark as complete')}</button>}
    </div>
  </article>
}

function Course({userId,sessionUnavailable}:{userId?:number;sessionUnavailable:boolean}) {
  const {english, language, tr} = useLearningLanguage()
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
  const title = (lesson && (english ? englishLesson(lesson).title : lesson.title)) || (block && (english ? englishBlockTitle(block) : block.title)) || (unit === 'review' ? tr('Повторение ошибок', 'Review mistakes') : tr('Криптография', 'Cryptography'))
  usePageTitle(title, {description:(lesson && (english ? englishLesson(lesson).intro : lesson.intro)) || tr('Курс криптографии с практикой, примерами на Python и тестами по каждой теме.', 'A cryptography course with hands-on practice, Python examples and a quiz for each topic.')})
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
  if (loading) return <main className="cr" role="status">{tr('Загружаем прогресс…', 'Loading your progress…')}</main>
  if (oldUnit(unit)) return <Navigate to={'/courses/oss/' + unit} replace/>
  const paidUnit=paidCryptoUnit(unit)
  if (paidUnit) return <Navigate to={base+'/premium/'+paidUnit} replace/>
  if (unit && !lesson && !block && unit !== 'review') return <Navigate to={base} replace/>
  const gameRefresh=phase+':'+p.done.length+':'+JSON.stringify(p.answers)
  return <main className="cr" lang={language}>
    <div className={'cr-language-bar'+(unit?' cr-language-bar-narrow':'')}><CourseLanguage/></div>
    <div className={'cr-sync' + (unit ? ' cr-sync-narrow' : '')}>
      {phase === 'guest' && sessionUnavailable && <span role="status">{tr('Аккаунт временно недоступен. Прогресс сохраняется на этом устройстве.', 'Your account is temporarily unavailable. Progress is saved on this device.')} <button onClick={() => window.location.reload()}>{tr('Повторить проверку', 'Check again')}</button></span>}
      {phase === 'guest' && !sessionUnavailable && <span>{tr('Гостевой режим · ', 'Guest mode · ')}<a href={(import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com') + '/login?redirect=' + encodeURIComponent(window.location.href)}>{tr('Войти для синхронизации', 'Sign in to sync')}</a></span>}
      {phase === 'saved' && <span><Check size={15}/> {tr('Сохранено в аккаунте', 'Saved to your account')}</span>}
      {phase === 'saving' && <span>{tr('Сохраняем…', 'Saving…')}</span>}
      {phase === 'offline' && <span role="alert">{tr('Нет связи с сервером. ', 'Unable to reach the server. ')}<button onClick={store.reload}>{tr('Повторить', 'Retry')}</button></span>}
      {phase === 'expired' && <span role="alert">{tr('Сеанс изменился. ', 'Your session has changed. ')}<button onClick={() => window.location.reload()}>{tr('Обновить страницу', 'Reload the page')}</button></span>}
      {temporary && phase !== 'saved' && <span role="alert">{tr('Браузер не разрешил локальное сохранение.', 'This browser has blocked local storage.')}</span>}
      {canImport && <button onClick={() => save(mergeProgress(p,guest))}>{tr('Перенести гостевой прогресс с этого устройства', 'Import guest progress from this device')}</button>}
    </div>
    {!unit ? <Contents p={p} gameRefresh={gameRefresh}/> : <div className="cr-read">
      <div className="cr-between cr-nav">
        <Link to={base}><ArrowLeft size={17}/> {tr('Программа', 'Syllabus')}</Link>
        <select aria-label={tr('Перейти к уроку или тесту', 'Go to a lesson or quiz')} value={unit} onChange={e => navigate(path(e.target.value))}>
          {unit === 'review' && <option value="review">{tr('Повторение ошибок', 'Review mistakes')}</option>}
          {blocks.map(b => <optgroup key={b.id} label={english ? englishBlockTitle(b) : b.title}>
            {b.lessons.map(l => <option key={l.id} value={l.id}>{p.done.includes(l.id) ? '✓ ' : ''}{english ? englishLesson(l).title : l.title}</option>)}
            <option value={b.id}>{tr('Тест · ', 'Quiz · ')}{english ? englishBlockTitle(b) : b.title}</option>
          </optgroup>)}
        </select>
      </div>
      {userId && <div className="cr-game-slot"><GameSummary compact refreshKey={gameRefresh}/></div>}
      {lesson ? <Reader key={unit} lesson={lesson} p={p} save={save}/> : <Quiz key={unit + '-' + refresh} block={block} progress={p} save={save}/>}
    </div>}
  </main>
}

export default function CryptographyPage() {
  const {tr} = useLearningLanguage()
  const {user, loading, sessionUnavailable} = useAuth()
  if (loading) return <main className="cr" role="status">{tr('Открываем курс…', 'Opening the course…')}</main>
  return <Course key={user?.id ?? 'guest'} userId={user?.id} sessionUnavailable={sessionUnavailable}/>
}
