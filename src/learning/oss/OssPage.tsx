import { PremiumPanel } from '../premium/PremiumPage'
import { StudyCoach, StudyTrail } from '../StudyGuide'
import { GameSummary } from '../game/GameSummary'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, ChevronRight, ListChecks, Mic, RotateCcw, Search } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { base, bank, dueTopics, isUnit, lessonById, mistakes, next, path, read, sections, testKeys, topics, type Session } from './course'
import type { Topic } from './model'
import { Oral, Practice } from './Practice'
import { IncidentLab } from './IncidentLab'
import { incidents } from './labs'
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

function Overview({p,save,gameRefresh}:Session & {gameRefresh:string}) {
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
  const recommended=next(p)
  const currentTopic=lessonById.get(recommended)
  const milestones=[
    {label:'Неделя 1',skill:'Распознавать угрозы и защищать ОС',groups:sections.slice(0,1)},
    {label:'Неделя 2',skill:'Различать атаки, вредоносное ПО и сетевые события',groups:sections.slice(1,2)},
    {label:'Практика',skill:'Расследовать учебные инциденты',groups:sections.slice(2)},
  ].map(({label,skill,groups})=>{
    const items=groups.flatMap(s=>s.topics)
    const unfinished=items.find(t=>!p.done.includes(t.id))
    const quiz=groups.find(s=>testKeys(s.id)?.some(k=>!(k in p.answers)))
    return {label,skill,completed:items.filter(t=>p.done.includes(t.id)).length,total:items.length,href:path(unfinished?.id ?? quiz?.id ?? groups[0].id)}
  })
  const recommendation=due ? {title:'Пора повторить · '+due,description:'Объясни ответ вслух, затем сравни с образцом. Интервал повторения зависит от твоего ответа.',href:path('oral'),action:'Открыть карточки'} :
    errors ? {title:'Отработай ошибки',description:'Открой вопросы, в которых ошибся, и попробуй ответить снова.',href:path('review'),action:'Разобрать ошибки'} :
    currentTopic ? {title:currentTopic.title,description:'Изучи пример, попробуй применить правило и закрепи его коротким тестом.',href:path(currentTopic.id),action:'К следующему уроку'} :
    recommended==='exam' && exam?.picks.length===20 ? {title:'Переходи к защите ОС',description:'Бесплатные темы и пробный экзамен пройдены. Следующий этап - анализ журналов и реагирование на инциденты.',href:base+'/premium',action:'Посмотреть недели 3-10'} :
    {title:recommended==='exam'?'Проверь готовность к экзамену':'Закрепи пройденную тему',description:recommended==='exam'?'20 вопросов на английском с разбором в конце.':'Проверь знания без конспекта и обрати внимание на объяснения.',href:path(recommended),action:'Открыть тест'}
  const search=query.trim().toLowerCase()
  const hits=topics.filter(t=>[t.title,t.intro,...t.steps,t.oral,t.answer,t.example,t.english].join(' ').toLowerCase().includes(search))
  const start=!!(p.last || p.done.length || Object.keys(p.answers).length)
  return <div className="cr-overview">
    <div className="cr-top">
      <div>
        <p className="cr-label">10 недель · первые 2 бесплатно</p>
        <h1>Безопасность ОС</h1>
        <p>Попробуй себя в роли аналитика: расследуй инциденты, распознавай атаки по признакам и осваивай защиту Ubuntu.</p>
        <div className="oss-links">
          <Link className="cr-btn" to={path(target)}>{start?'Продолжить':'Начать курс'} <ArrowRight size={18}/></Link>
          <Link className="cr-plain" to={path('exam')}>{exam?.picks.length===20?'Разбор экзамена':exam?'Продолжить экзамен':'Пробный экзамен'} · 20</Link>
        </div>
      </div>
      <Handshake/>
    </div>
    <div className="cr-game-slot"><GameSummary refreshKey={gameRefresh}/></div>
    <StudyTrail course="oss" milestones={milestones}/>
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
              <span>{t.title}{incidents[t.id] && <small className="cr-lab-tag">Симуляция инцидента</small>}</span><ChevronRight size={17}/>
            </Link>)}
            {!search && quiz}
          </details>
        })}
        {tests && <Link className="cr-row cr-test" to={path('exam')}><ListChecks size={19}/><span>Пробный экзамен<small>20 вопросов на английском · разбор в конце</small></span><ChevronRight size={17}/></Link>}
      </div>
      <aside>
        <StudyCoach recommendation={recommendation} completed={p.done.length} totalLessons={topics.length} answered={Object.keys(p.answers).length} correct={Object.values(p.answers).filter(v=>v===0).length} totalQuestions={bank.length}>
          <Link to={path('oral')}><Mic size={17}/>{due?'Карточки к повторению · '+due:'Устный опрос'}</Link>
          {!!errors && <Link to={path('review')}><RotateCcw size={17}/>Разобрать ошибки · {errors}</Link>}
          <Link to={path('exam')}><ListChecks size={17}/>Экзамен · 20 вопросов</Link>
          <Link to={path('ransom')}>Практика: ransomware <ArrowRight size={16}/></Link>
        </StudyCoach>
      </aside>
    </div>
    <PremiumPanel course="oss"/>
  </div>
}

function Reader({topic:t,p,save}:Session & {topic:Topic}) {
  const section=sections.find(s=>s.topics.includes(t))!
  const done=p.done.includes(t.id)
  const lessonIndex=section.topics.indexOf(t)
  const quiz='quiz-'+t.id
  const following = section.topics[lessonIndex+1]?.id ?? section.id
  function finish(last:string) {
    const cards = {...p.cards}
    if (!cards[t.id]) cards[t.id]={due:Date.now()+86400000,level:0}
    save({...p,done:done?p.done:[...p.done,t.id],last,cards})
  }
  return <article className="cr-paper">
    <div className="oss-reader-meta">
      <span className="cr-label">{section.label} · Урок {lessonIndex+1} из {section.topics.length}</span>
      {done && <span className="oss-completed"><CheckCircle2 size={16}/> Пройдено</span>}
    </div>
    <h1>{t.title}</h1>
    <p className="cr-intro">{t.intro}</p>
    {t.pages && <small className="oss-source">Слайды лекции {t.pages}</small>}
    <h2>Разберись в теме</h2>
    <ol>{t.steps.map(text=><li key={text}>{text}</li>)}</ol>
    <h2>Разбор на примере</h2>
    <pre>{t.example}</pre>
    {t.id==='tcp' && <Handshake/>}
    {incidents[t.id] && <IncidentLab topic={t.id}/>}
    <section className="oss-recall">
      <div className="oss-recall-label"><Mic size={18}/> Активное повторение</div>
      <h2>Ответь вслух</h2>
      <p>{t.oral}</p>
      <details className="cr-review"><summary>Сверить с образцом</summary>
        <p>{t.answer}</p><p lang="en">{t.english}</p>
      </details>
    </section>
    <div className="cr-actions">
      <Link className="cr-btn" to={path(quiz)} onClick={()=>finish(quiz)}>
        {done?'Проверить себя':'Завершить и проверить себя'} <ArrowRight size={17}/>
      </Link>
      <Link className="cr-plain" to={path(following)}
        onClick={()=>finish(following)}>Дальше без проверки</Link>
    </div>
  </article>
}

function Course({userId,sessionUnavailable}:{userId?:number;sessionUnavailable:boolean}) {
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
  const gameRefresh=phase+':'+p.done.length+':'+JSON.stringify(p.answers)
  return <main className="cr oss" lang="ru">
    <div className={'cr-sync'+(unit?' cr-sync-narrow':'')}>
      {phase==='guest' && sessionUnavailable && <span role="status">Аккаунт временно недоступен. Прогресс сохраняется на этом устройстве. <button onClick={()=>window.location.reload()}>Повторить проверку</button></span>}
      {phase==='guest' && !sessionUnavailable && <span>Прогресс на этом устройстве · <a href={(import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com')+'/login?redirect='+encodeURIComponent(window.location.href)}>Войти для синхронизации</a></span>}
      {phase==='saved' && <span><Check size={15}/> Сохранено в аккаунте</span>}
      {phase==='saving' && <span>Синхронизируем прогресс…</span>}
      {phase==='offline' && <span role="alert">Нет связи с сервером. <button onClick={store.reload}>Повторить</button></span>}
      {phase==='expired' && <span role="alert">Сеанс завершён. <button onClick={()=>window.location.reload()}>Обновить страницу</button></span>}
      {temporary && phase!=='saved' && <span role="alert">Браузер не разрешил локальное сохранение.</span>}
      {canImport && <button onClick={()=>save(imported)}>Перенести гостевой прогресс с этого устройства</button>}
    </div>
    {!unit?<Overview p={p} save={save} gameRefresh={gameRefresh}/>:<div className="cr-read">
      <nav className="cr-between cr-nav">
        <Link to={base}><ArrowLeft size={17}/>Программа OSS</Link>
        <Link to={path('oral')}>Устный опрос</Link>
      </nav>
      {userId && <div className="cr-game-slot"><GameSummary compact refreshKey={gameRefresh}/></div>}
      {topic?<Reader key={unit} topic={topic} p={p} save={save}/>:
        unit==='oral'?<Oral key={unit+'-'+refresh} p={p} save={save}/>:<Practice key={unit+'-'+refresh} p={p} save={save} unit={unit}/>}
    </div>}
  </main>
}

export default function OssPage() {
  const {user,loading,sessionUnavailable}=useAuth()
  if (loading) return <main className="cr" role="status">Открываем курс…</main>
  return <Course key={user?.id ?? 'guest'} userId={user?.id} sessionUnavailable={sessionUnavailable}/>
}
