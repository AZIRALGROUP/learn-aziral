import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleCheck, ListChecks, Minus, Plus } from 'lucide-react'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { useAuth } from '../../app/contexts/AuthContext'
import { base, blocks, lessons, missed, nextUnit, path, questions, readProgress, type Progress, type Save } from './course'
import type { Lesson } from './model'
import { Lab } from './Lab'
import { Quiz } from './Quiz'
import './course.css'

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

function Contents({p}: {p: Progress}) {
  const [tests, setTests] = useState(false)
  const target = nextUnit(p)
  const mistakes = missed(p).length
  const answered = Object.keys(p.answers).length
  return <div className="cr-overview">
    <section className="cr-top">
      <div>
        <p className="cr-label">Открытый курс · 10 недель</p>
        <h1>Криптография</h1>
        <p>От первых битов до защищённой связи. Разбирай примеры, меняй параметры и проверяй себя после каждой темы.</p>
        <Link className="cr-btn" to={path(target || lessons[0].id)}>{!target ? 'Повторить курс' : (p.done.length || answered) ? 'Продолжить' : 'Начать курс'} <ArrowRight size={18}/></Link>
      </div>
      <Cipher/>
    </section>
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
            {i === 5 && <h2 className="cr-extra">Дополнительно · Безопасность ОС</h2>}
            {tests ? quiz : <details className="cr-section" open={focus || (!target && !i)}>
              <summary><span className="cr-order">{String(i+1).padStart(2,'0')}</span>
                <span><small>{b.period}</small>{b.title}</span>
                <small>{completed}/{b.lessons.length}</small><ChevronDown size={18}/>
              </summary>
              {b.lessons.map(l => <Link className="cr-row" key={l.id} to={path(l.id)}>
                {p.done.includes(l.id) ? <CircleCheck size={18} aria-label="Пройдено" className="cr-done"/> : <span className="cr-empty"/>}
                <span>{l.title}</span><ChevronRight size={17}/>
              </Link>)}
              {quiz}
            </details>}
          </div>
        })}
      </div>
      <aside>
        <h2>Мой прогресс</h2>
        <div className="cr-between">Уроки <strong>{p.done.length} / {lessons.length}</strong></div>
        <progress aria-label="Уроки" value={p.done.length} max={lessons.length}/>
        <div className="cr-between">Вопросы <strong>{answered} / {questions.length}</strong></div>
        <progress aria-label="Ответы" value={answered} max={questions.length}/>
        <p>Прогресс сохраняется в этом браузере. В общий счёт входят и уроки по безопасности ОС.</p>
        {!!mistakes && <Link to={path('review')}>Повторить ошибки <ArrowRight size={16}/></Link>}
      </aside>
    </div>
  </div>
}

function Reader({lesson:l, p, save}: {lesson:Lesson; p:Progress; save:Save}) {
  const b = blocks.find(block => block.lessons.includes(l))!
  const i = b.lessons.indexOf(l)
  const next = b.lessons[i+1]
  const done = p.done.includes(l.id)
  const finish = () => { if (!done) save({...p, done:[...p.done,l.id]}) }
  return <article className="cr-paper">
    <p className="cr-label">{l.id.startsWith('oss-') ? 'Безопасность ОС' : 'Неделя ' + l.week} · <span lang="en">{l.term}</span></p>
    <h1>{l.title}</h1>
    <p className="cr-intro">{l.intro}</p>
    <ol>{l.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <pre>{l.example}</pre>
    <Lab id={l.id}/>
    <h2>Твой ход</h2>
    <p>{l.practice}</p>
    <details className="cr-review"><summary>Показать решение</summary><p>{l.solution}</p></details>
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

function Course({storageKey}:{storageKey:string}) {
  const [p, setProgress] = useState(() => readProgress(storageKey))
  const [temporary, setTemporary] = useState(false)
  const navigate = useNavigate()
  const {unit} = useParams()
  const lesson = lessons.find(l => l.id === unit)
  const block = blocks.find(b => b.id === unit)
  const title = lesson?.title || block?.title || (unit === 'review' ? 'Повторение ошибок' : 'Криптография')
  usePageTitle(title, {description:lesson?.intro || 'Открытый курс криптографии с практикой, примерами на Python и тестами по каждой теме.'})
  const save: Save = progress => {
    setProgress(progress)
    try {localStorage.setItem(storageKey, JSON.stringify(progress)); setTemporary(false)}
    catch {setTemporary(true)}
  }
  if (unit && !lesson && !block && unit !== 'review') return <Navigate to={base} replace/>
  return <main className="cr" lang="ru">
    {temporary && <p role="alert">Браузер не разрешил сохранение. Прогресс доступен до перезагрузки страницы.</p>}
    {!unit ? <Contents p={p}/> : <div className="cr-read">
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
      {lesson ? <Reader key={unit} lesson={lesson} p={p} save={save}/> : <Quiz key={unit} block={block} progress={p} save={save}/>}
    </div>}
  </main>
}

export default function CryptographyPage() {
  const {user, loading} = useAuth()
  if (loading) return <main className="cr" role="status">Открываем курс…</main>
  const storageKey = 'aziral:crypto:v1:' + (user?.id ?? 'guest')
  return <Course key={storageKey} storageKey={storageKey}/>
}
