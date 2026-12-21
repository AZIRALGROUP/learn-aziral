import { PremiumPanel } from '../premium/PremiumPage'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, ChevronRight, ListChecks, Mic, RotateCcw, Search } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { base, bank, dueTopics, isUnit, lessonById, mistakes, next, path, read, sections, testKeys, topics, type Session } from './course'
import type { Topic } from './model'
import { Oral, Practice } from './Practice'
import { guestKey, mergeProgress, OssProgress } from './progress'
import '../course.css'
import './oss.css'

const handshake = ['Клиент запрашивает соединение.', 'Сервер подтверждает запрос и отправляет свой SYN.', 'Клиент подтверждает ответ. Соединение установлено.']
function Handshake() {
  const [step,setStep]=useState(0)
  return <section className="oss-demo" aria-label="Схема TCP">
    <div className="cr-between"><strong>Как работает TCP</strong><span>{step+1} / 3</span></div>
    <div className="cr-between"><small>Клиент</small><small>Сервер</small></div>
    <div className="oss-lines">
      {['SYN','SYN-ACK','ACK'].map((flag,i)=>
        <button key={flag} aria-pressed={step===i} onClick={()=>setStep(i)}>
          <i/>{flag}<i/>{i===1?<ChevronRight className="oss-reverse" size={19}/>:<ChevronRight size={19}/>}
        </button>)}
    </div>
    <div aria-live="polite">{handshake[step]}</div>
    <button className="cr-plain" onClick={()=>setStep((step+1)%3)}>
      {step===2?'Сначала':'Следующий шаг'} <ArrowRight size={16}/>
    </button>
  </section>
}

function Overview({p,save}:Session) {
  const [query,setQuery]=useState('')
  const [tests,setTests]=useState(false)
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),30000)
    return ()=>window.clearInterval(timer)
  },[])
  const due=dueTopics(p,now).length
  const errors=mistakes(p).length
  const target=p.last || next(p)
  const exam=p.runs.exam
  const search=query.trim().toLowerCase()
  const hits=topics.filter(t=>[t.title,t.intro,...t.steps,t.oral,t.answer,t.example,t.english].join(' ').toLowerCase().includes(search))
  const start=!!(p.last || p.done.length || Object.keys(p.answers).length)
  return <div className="cr-overview">
    <div className="cr-top">
      <div>
        <h1>Безопасность ОС</h1>
        <p>10 недель OSS. Начни с двух бесплатных недель, разберись в угрозах и учись защищать Ubuntu.</p>
        <div className="oss-links">
          <Link className="cr-btn" to={path(target)}>{start?'Продолжить':'Начать курс'} <ArrowRight size={18}/></Link>
          <Link className="cr-plain" to={path('exam')}>{exam?.picks.length===20?'Разбор экзамена':exam?'Продолжить экзамен':'Пробный экзамен'} · 20</Link>
        </div>
      </div>
      <Handshake/>
    </div>
    <div className="cr-body">
      <div>
        <div className="cr-tabs">
          <button aria-pressed={!tests} onClick={()=>setTests(false)}>Программа</button>
          <button aria-pressed={tests} onClick={()=>setTests(true)}>Тесты</button>
          <Link to={path('oral')}><Mic size={17}/> Устно{due?' · '+due:''}</Link>
          {!!errors && <Link to={path('review')}>Ошибки · {errors}</Link>}
        </div>
        {!tests && <label className="oss-search"><Search size={18}/><input aria-label="Найти тему или термин"
          type="search" placeholder="Найти тему или термин, например IOC" value={query} onChange={e=>setQuery(e.target.value)}/></label>}
        {!tests && !hits.length && <p>Тема не найдена. Попробуй другой термин или сокращение.</p>}
        {sections.map((s,i)=>{
          const keys=testKeys(s.id)!
          const count=keys.filter(k=>p.answers[k]!==undefined).length
          const score=keys.filter(k=>p.answers[k]===0).length
          const rows=s.topics.filter(t=>hits.includes(t))
          const run=p.runs[s.id]
          const quiz=<Link key={s.id} className="cr-row cr-test" to={path(s.id)}>
            <ListChecks size={19}/><span>{tests?s.name:'Тест по разделу'}
            <small>{run && run.picks.length<keys.length?'Продолжить · '+run.picks.length+' из '+keys.length :
              count?'Верно '+score+' из '+keys.length:'Вопросов · '+keys.length}</small></span><ChevronRight size={17}/>
          </Link>
          if (tests) return quiz
          if (!rows.length) return null
          const active=s.id===target || rows.some(t=>t.id===target || 'quiz-'+t.id===target)
          return <details key={s.id} className="cr-section" open={!!search || active || (!i && target==='exam')}>
            <summary><span className="cr-order">{String(i+1).padStart(2,'0')}</span>
              <span><small>{s.label}</small>{s.name}</span>
              <small>{s.topics.filter(t=>p.done.includes(t.id)).length}/{s.topics.length}</small><ChevronDown size={18}/>
            </summary>
            {rows.map(t=><Link className="cr-row" key={t.id} to={path(t.id)} onClick={()=>save({...p,last:t.id})}>
              {p.done.includes(t.id)?<CheckCircle2 className="cr-done" aria-label="Пройдено" size={18}/>:<span className="cr-empty"/>}
              <span>{t.title}</span><ChevronRight size={17}/>
            </Link>)}
            {!search && quiz}
          </details>
        })}
        {tests && <Link className="cr-row cr-test" to={path('exam')}><ListChecks size={19}/><span>Пробный экзамен<small>20 вопросов на английском · разбор в конце</small></span><ChevronRight size={17}/></Link>}
      </div>
      <aside>
        <h2>Бесплатная часть · мой прогресс</h2>
        <div className="cr-between">Уроки и разборы <strong>{p.done.length} / {topics.length}</strong></div>
        <progress aria-label="Уроки и разборы" value={p.done.length} max={topics.length}/>
        <div className="cr-between">Верные ответы <strong>{Object.values(p.answers).filter(v=>v===0).length} / {bank.length}</strong></div>
        <progress aria-label="Верные ответы" value={Object.values(p.answers).filter(v=>v===0).length} max={bank.length}/>

        <Link to={path('oral')}><Mic size={17}/>{due?'Пора повторить · '+due:'Устный опрос'}</Link>
        {!!errors && <Link to={path('review')}><RotateCcw size={17}/>Разобрать ошибки · {errors}</Link>}
        <details className="cr-review"><summary>Как готовиться</summary>
          <p>Сначала пройди пробный экзамен без подсказок. Открой уроки из разбора ошибок и объясни каждый пример своими словами.</p>
          <p>После урока закрой конспект и ответь на вопросы. На следующий день начни с устного опроса. Повторяй сложные темы, пока сможешь назвать признак и привести свой пример.</p>
        </details>
      </aside>
    </div>
    <PremiumPanel course="oss"/>
  </div>
}

function Reader({topic:t,p,save}:Session & {topic:Topic}) {
  const section=sections.find(s=>s.topics.includes(t))!
  const done=p.done.includes(t.id)
  const quiz='quiz-'+t.id
  const following = section.topics[section.topics.indexOf(t)+1]?.id ?? section.id
  function finish(last:string) {
    const cards = {...p.cards}
    if (!cards[t.id]) cards[t.id]={due:Date.now()+86400000,level:0}
    save({...p,done:done?p.done:[...p.done,t.id],last,cards})
  }
  return <article className="cr-paper">
    <h1>{t.title}</h1>
    <p className="cr-label">{section.label}{t.pages && ' · Слайды '+t.pages}</p>
    <p className="cr-intro">{t.intro}</p>
    <ol>{t.steps.map(text=><li key={text}>{text}</li>)}</ol>
    <pre>{t.example}</pre>
    {t.id==='tcp' && <Handshake/>}
    <h2>Ответь вслух</h2>
    <p>{t.oral}</p>
    <details className="cr-review"><summary>Сверить с образцом</summary>
      <p>{t.answer}</p><p lang="en">{t.english}</p>
    </details>
    <div className="cr-actions">
      <Link className="cr-btn" to={path(quiz)} onClick={()=>finish(quiz)}>
        {done?'Проверить себя':'Завершить и проверить себя'} <ArrowRight size={17}/>
      </Link>
      <Link className="cr-plain" to={path(following)}
        onClick={()=>finish(following)}>Дальше без проверки</Link>
    </div>
  </article>
}

function Course({userId}:{userId?:number}) {
  const {unit=''}=useParams()
  const [store]=useState(()=>new OssProgress(userId))
  const {progress:p,phase,temporary,refresh}=useSyncExternalStore(store.subscribe,store.get)
  const [guest]=useState(()=>read(guestKey))
  const save=store.save
  const topic=lessonById.get(unit)
  const loading=phase==='loading'
  const imported=userId ? mergeProgress(p,guest) : p
  const canImport=userId && !loading && phase!=='expired' &&
    JSON.stringify(imported)!==JSON.stringify(p)
  usePageTitle((topic?.title ?? 'Безопасность ОС')+' · OSS',{description:topic?.intro ?? 'Курс Operating System Security с примерами в Ubuntu, устной практикой и тестами.'})
  useEffect(()=>{
    if (!userId) return
    const pull=()=>{
      if (document.visibilityState!=='hidden') store.reload()
    }
    if (!unit || store.get().phase==='loading') store.reload()
    window.addEventListener('online',pull)
    window.addEventListener('focus',pull)
    document.addEventListener('visibilitychange',pull)
    const timer=window.setInterval(()=>{
      if (!unit || store.get().phase==='offline') pull()
    },30000)
    return ()=>{
      window.removeEventListener('online',pull)
      window.removeEventListener('focus',pull)
      document.removeEventListener('visibilitychange',pull)
      window.clearInterval(timer)
    }
  },[store,unit,userId])
  useEffect(()=>{
    if (!loading && isUnit(unit)) store.visit(unit)
  },[store,unit,loading])
  if (loading) return <main className="cr" role="status">Загружаем прогресс OSS…</main>
  if (unit && !isUnit(unit)) return <Navigate to={base} replace/>
  return <main className="cr oss" lang="ru">
    <div className={'cr-sync'+(unit?' cr-sync-narrow':'')}>
      {phase==='guest' && <span>Прогресс на этом устройстве · <a href={(import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com')+'/login?redirect='+encodeURIComponent(window.location.href)}>Войти для синхронизации</a></span>}
      {phase==='saved' && <span><Check size={15}/> Сохранено в аккаунте</span>}
      {phase==='saving' && <span>Синхронизируем прогресс…</span>}
      {phase==='offline' && <span role="alert">Нет связи с сервером. <button onClick={store.reload}>Повторить</button></span>}
      {phase==='expired' && <span role="alert">Сеанс завершён. <button onClick={()=>window.location.reload()}>Обновить страницу</button></span>}
      {temporary && phase!=='saved' && <span role="alert">Браузер не разрешил локальное сохранение.</span>}
      {canImport && <button onClick={()=>save(imported)}>Перенести гостевой прогресс с этого устройства</button>}
    </div>
    {!unit?<Overview p={p} save={save}/>:<div className="cr-read">
      <nav className="cr-between cr-nav">
        <Link to={base}><ArrowLeft size={17}/>Программа OSS</Link>
        <Link to={path('oral')}>Устный опрос</Link>
      </nav>
      {topic?<Reader key={unit} topic={topic} p={p} save={save}/>:
        unit==='oral'?<Oral key={unit+'-'+refresh} p={p} save={save}/>:<Practice key={unit+'-'+refresh} p={p} save={save} unit={unit}/>}
    </div>}
  </main>
}

export default function OssPage() {
  const {user,loading}=useAuth()
  if (loading) return <main className="cr" role="status">Открываем курс…</main>
  return <Course key={user?.id ?? 'guest'} userId={user?.id}/>
}
