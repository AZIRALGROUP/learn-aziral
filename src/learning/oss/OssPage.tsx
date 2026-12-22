import { PremiumPanel } from '../premium/PremiumPage'
import { StudyCoach, StudyTrail } from '../StudyGuide'
import { GameSummary } from '../game/GameSummary'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, ChevronRight, ListChecks, Mic, RotateCcw, Search } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { useLearningLanguage } from '../language'
import { CourseLanguage } from '../CourseLanguage'
import { displaySection, displayTopic } from './display'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { base, bank, dueTopics, isUnit, mistakes, next, path, read, sections, testKeys, topics, type Session } from './course'
import type { Topic } from './model'
import { Oral, Practice } from './Practice'
import { IncidentLab } from './IncidentLab'
import { incidents } from './labs'
import { guestKey, mergeProgress, OssProgress } from './progress'
import '../course.css'
import './oss.css'

function Handshake() {
  const {tr}=useLearningLanguage()
  const handshake=[
    tr('Клиент запрашивает соединение.', 'The client requests a connection.'),
    tr('Сервер подтверждает запрос и отправляет свой SYN.', 'The server acknowledges the request and sends its own SYN.'),
    tr('Клиент подтверждает ответ. Соединение установлено.', 'The client acknowledges the reply. The connection is established.'),
  ]
  const [step,setStep]=useState(0)
  return <section className="oss-demo" aria-label={tr('Схема TCP', 'TCP handshake diagram')}>
    <div className="cr-between"><strong>{tr('Как работает TCP', 'How TCP works')}</strong><span>{step+1} / 3</span></div>
    <div className="cr-between"><small>{tr('Клиент', 'Client')}</small><small>{tr('Сервер', 'Server')}</small></div>
    <div className="oss-lines">
      {['SYN','SYN-ACK','ACK'].map((flag,i)=>
        <button key={flag} aria-pressed={step===i} onClick={()=>setStep(i)}>
          <i/>{flag}<i/>{i===1?<ChevronRight className="oss-reverse" size={19}/>:<ChevronRight size={19}/>}
        </button>)}
    </div>
    <div aria-live="polite">{handshake[step]}</div>
    <button className="cr-plain" onClick={()=>setStep((step+1)%3)}>
      {step===2?tr('Сначала', 'Start over'):tr('Следующий шаг', 'Next step')} <ArrowRight size={16}/>
    </button>
  </section>
}

function Overview({p,save,gameRefresh}:Session & {gameRefresh:string}) {
  const {english,tr}=useLearningLanguage()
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
  const currentTopic=displayTopic(recommended,english)
  const milestones=[
    {label:tr('Неделя 1', 'Week 1'),skill:tr('Распознавать угрозы и защищать ОС', 'Identify threats and protect operating systems'),groups:sections.slice(0,1)},
    {label:tr('Неделя 2', 'Week 2'),skill:tr('Различать атаки, вредоносное ПО и сетевые события', 'Distinguish attacks, malware, and network events'),groups:sections.slice(1,2)},
    {label:tr('Практика', 'Practice'),skill:tr('Расследовать учебные инциденты', 'Investigate simulated incidents'),groups:sections.slice(2)},
  ].map(({label,skill,groups})=>{
    const items=groups.flatMap(s=>s.topics)
    const unfinished=items.find(t=>!p.done.includes(t.id))
    const quiz=groups.find(s=>testKeys(s.id)?.some(k=>!(k in p.answers)))
    return {label,skill,completed:items.filter(t=>p.done.includes(t.id)).length,total:items.length,href:path(unfinished?.id ?? quiz?.id ?? groups[0].id)}
  })
  const recommendation=due ? {title:tr('Пора повторить · ', 'Ready for review · ')+due,description:tr('Объясни ответ вслух, затем сравни с образцом. Интервал повторения зависит от твоего ответа.', 'Explain your answer aloud, then compare it with the model answer. When you next review the card depends on your response.'),href:path('oral'),action:tr('Открыть карточки', 'Open flashcards')} :
    errors ? {title:tr('Отработай ошибки', 'Review your mistakes'),description:tr('Открой вопросы, в которых ошибся, и попробуй ответить снова.', 'Open the questions you missed and try answering them again.'),href:path('review'),action:tr('Разобрать ошибки', 'Review mistakes')} :
    currentTopic ? {title:currentTopic.title,description:tr('Изучи пример, попробуй применить правило и закрепи его коротким тестом.', 'Study the example, apply the principle, then take a short quiz.'),href:path(currentTopic.id),action:tr('К следующему уроку', 'Go to the next lesson')} :
    recommended==='exam' && exam?.picks.length===20 ? {title:tr('Переходи к защите ОС', 'Continue with OS protection'),description:tr('Бесплатные темы и пробный экзамен пройдены. Следующий этап - анализ журналов и реагирование на инциденты.', 'You have completed the free modules and the mock exam. Next up are log analysis and incident response.'),href:base+'/premium',action:tr('Посмотреть недели 3-10', 'Explore weeks 3-10')} :
    {title:recommended==='exam'?tr('Проверь готовность к экзамену', 'Check your exam readiness'):tr('Закрепи пройденную тему', 'Review this module'),description:recommended==='exam'?tr('20 вопросов на английском с разбором в конце.', '20 questions in English, with explanations at the end.'):tr('Проверь знания без конспекта и обрати внимание на объяснения.', 'Test your knowledge from memory and read the explanations.'),href:path(recommended),action:tr('Открыть тест', 'Open quiz')}
  const search=query.trim().toLowerCase()
  const hits=new Set(topics.filter(original=>{
    const topic=displayTopic(original.id, english) ?? original
    return [topic.title,topic.intro,...topic.steps,topic.oral,topic.answer,topic.example,topic.english].join(' ').toLowerCase().includes(search)
  }).map(t=>t.id))
  const start=!!(p.last || p.done.length || Object.keys(p.answers).length)
  return <div className="cr-overview">
    <div className="cr-top">
      <div>
        <p className="cr-label">{tr('10 недель · первые 2 бесплатно', '10 weeks · first 2 weeks free')}</p>
        <h1>{tr('Безопасность ОС', 'Operating System Security')}</h1>
        <p>{tr('Попробуй себя в роли аналитика: расследуй инциденты, распознавай атаки по признакам и осваивай защиту Ubuntu.', 'Step into the role of a security analyst. Investigate incidents, spot signs of attacks, and learn how to protect Ubuntu.')}</p>
        <div className="oss-links">
          <Link className="cr-btn" to={path(target)}>{start?tr('Продолжить', 'Continue'):tr('Начать курс', 'Start course')} <ArrowRight size={18}/></Link>
          <Link className="cr-plain" to={path('exam')}>{exam?.picks.length===20?tr('Разбор экзамена', 'Review mock exam'):exam?tr('Продолжить экзамен', 'Resume mock exam'):tr('Пробный экзамен', 'Mock exam')} · 20</Link>
        </div>
      </div>
      <Handshake/>
    </div>
    <div className="cr-game-slot"><GameSummary refreshKey={gameRefresh}/></div>
    <StudyTrail course="oss" milestones={milestones}/>
    <div className="cr-body">
      <div>
        <div className="cr-tabs">
          <button aria-pressed={!tests} onClick={()=>setTests(false)}>{tr('Программа', 'Syllabus')}</button>
          <button aria-pressed={tests} onClick={()=>setTests(true)}>{tr('Тесты', 'Quizzes')}</button>
          <Link to={path('oral')}><Mic size={17}/>{tr(' Устно', ' Oral practice')}{due?' · '+due:''}</Link>
          {!!errors && <Link to={path('review')}>{tr('Ошибки · ', 'Mistakes · ')}{errors}</Link>}
        </div>
        {!tests && <label className="oss-search"><Search size={18}/><input aria-label={tr('Найти тему или термин', 'Find a topic or term')}
          type="search" placeholder={tr('Найти тему или термин, например IOC', 'Find a topic or term, e.g. IOC')} value={query} onChange={e=>setQuery(e.target.value)}/></label>}
        {!tests && !hits.size && <p>{tr('Тема не найдена. Попробуй другой термин или сокращение.', 'No matching topics. Try another term or abbreviation.')}</p>}
        {sections.map((s,i)=>{
          const keys=testKeys(s.id)!
          const count=keys.filter(k=>p.answers[k]!==undefined).length
          const score=keys.filter(k=>p.answers[k]===0).length
          const rows=s.topics.filter(t=>hits.has(t.id))
          const {label,name}=displaySection(s,english)
          const run=p.runs[s.id]
          const quiz=<Link key={s.id} className="cr-row cr-test" to={path(s.id)}>
            <ListChecks size={19}/><span>{tests?name:tr('Тест по разделу', 'Module quiz')}
            <small>{run && run.picks.length<keys.length?tr('Продолжить · ', 'Resume · ')+run.picks.length+tr(' из ', ' of ')+keys.length :
              count?tr('Верно ', 'Correct: ')+score+tr(' из ', ' of ')+keys.length:tr('Вопросов · ', 'Questions · ')+keys.length}</small></span><ChevronRight size={17}/>
          </Link>
          if (tests) return quiz
          if (!rows.length) return null
          const active=s.id===target || rows.some(t=>t.id===target || 'quiz-'+t.id===target)
          return <details key={s.id} className="cr-section" open={!!search || active || (!i && target==='exam')}>
            <summary><span className="cr-order">{String(i+1).padStart(2,'0')}</span>
              <span><small>{label}</small>{name}</span>
              <small>{s.topics.filter(t=>p.done.includes(t.id)).length}/{s.topics.length}</small><ChevronDown size={18}/>
            </summary>
            {rows.map(t=><Link className="cr-row" key={t.id} to={path(t.id)} onClick={()=>save({...p,last:t.id})}>
              {p.done.includes(t.id)?<CheckCircle2 className="cr-done" aria-label={tr('Пройдено', 'Completed')} size={18}/>:<span className="cr-empty"/>}
              <span>{displayTopic(t.id,english)?.title}{incidents[t.id] && <small className="cr-lab-tag">{tr('Симуляция инцидента', 'Incident simulation')}</small>}</span><ChevronRight size={17}/>
            </Link>)}
            {!search && quiz}
          </details>
        })}
        {tests && <Link className="cr-row cr-test" to={path('exam')}><ListChecks size={19}/><span>{tr('Пробный экзамен', 'Mock exam')}<small>{tr('20 вопросов на английском · разбор в конце', '20 questions in English · explanations at the end')}</small></span><ChevronRight size={17}/></Link>}
      </div>
      <aside>
        <StudyCoach recommendation={recommendation} completed={p.done.length} totalLessons={topics.length} answered={Object.keys(p.answers).length} correct={Object.values(p.answers).filter(v=>v===0).length} totalQuestions={bank.length}>
          <Link to={path('oral')}><Mic size={17}/>{due?tr('Карточки к повторению · ', 'Flashcards due · ')+due:tr('Устный опрос', 'Oral practice')}</Link>
          {!!errors && <Link to={path('review')}><RotateCcw size={17}/>{tr('Разобрать ошибки · ', 'Review mistakes · ')}{errors}</Link>}
          <Link to={path('exam')}><ListChecks size={17}/>{tr('Экзамен · 20 вопросов', 'Mock exam · 20 questions')}</Link>
          <Link to={path('ransom')}>{tr('Практика: ransomware', 'Practice · ransomware')} <ArrowRight size={16}/></Link>
        </StudyCoach>
      </aside>
    </div>
    <PremiumPanel course="oss"/>
  </div>
}

function Reader({topic:t,p,save}:Session & {topic:Topic}) {
  const {english,tr}=useLearningLanguage()
  const section=sections.find(s=>s.topics.some(topic=>topic.id===t.id))!
  const done=p.done.includes(t.id)
  const lessonIndex=section.topics.findIndex(topic=>topic.id===t.id)
  const quiz='quiz-'+t.id
  const following = section.topics[lessonIndex+1]?.id ?? section.id
  function finish(last:string) {
    const cards = {...p.cards}
    if (!cards[t.id]) cards[t.id]={due:Date.now()+86400000,level:0}
    save({...p,done:done?p.done:[...p.done,t.id],last,cards})
  }
  return <article className="cr-paper">
    <div className="oss-reader-meta">
      <span className="cr-label">{displaySection(section,english).label}{tr(' · Урок ', ' · Lesson ')}{lessonIndex+1}{tr(' из ', ' of ')}{section.topics.length}</span>
      {done && <span className="oss-completed"><CheckCircle2 size={16}/>{tr(' Пройдено', ' Completed')}</span>}
    </div>
    <h1>{t.title}</h1>
    <p className="cr-intro">{t.intro}</p>
    {t.pages && <small className="oss-source">{tr('Слайды лекции ', 'Lecture slides ')}{t.pages}</small>}
    <h2>{tr('Разберись в теме', 'Understand the concept')}</h2>
    <ol>{t.steps.map(text=><li key={text}>{text}</li>)}</ol>
    <h2>{tr('Разбор на примере', 'Worked example')}</h2>
    <pre>{t.example}</pre>
    {t.id==='tcp' && <Handshake/>}
    {incidents[t.id] && <IncidentLab topic={t.id}/>}
    <section className="oss-recall">
      <div className="oss-recall-label"><Mic size={18}/>{tr(' Активное повторение', ' Active recall')}</div>
      <h2>{tr('Ответь вслух', 'Answer aloud')}</h2>
      <p>{t.oral}</p>
      <details className="cr-review"><summary>{tr('Сверить с образцом', 'Compare with the model answer')}</summary>
        <p>{t.answer}</p><p lang="en">{t.english}</p>
      </details>
    </section>
    <div className="cr-actions">
      <Link className="cr-btn" to={path(quiz)} onClick={()=>finish(quiz)}>
        {done?tr('Проверить себя', 'Test yourself'):tr('Завершить и проверить себя', 'Finish lesson and take quiz')} <ArrowRight size={17}/>
      </Link>
      <Link className="cr-plain" to={path(following)}
        onClick={()=>finish(following)}>{tr('Дальше без проверки', 'Continue without quiz')}</Link>
    </div>
  </article>
}

function Course({userId,sessionUnavailable}:{userId?:number;sessionUnavailable:boolean}) {
  const {english,language,tr}=useLearningLanguage()
  const {unit=''}=useParams()
  const [store]=useState(()=>new OssProgress(userId))
  const {progress:p,phase,temporary,refresh}=useSyncExternalStore(store.subscribe,store.get)
  const [guest]=useState(()=>read(guestKey))
  const save=store.save
  const topic=displayTopic(unit,english)
  const loading=phase==='loading'
  const imported=userId ? mergeProgress(p,guest) : p
  const canImport=userId && !loading && phase!=='expired' &&
    JSON.stringify(imported)!==JSON.stringify(p)
  usePageTitle((topic?.title ?? tr('Безопасность ОС', 'Operating System Security'))+' · OSS',{description:topic?.intro ?? tr('Курс Operating System Security с примерами в Ubuntu, устной практикой и тестами.', 'Study operating system security with Ubuntu examples, oral practice, and quizzes.')})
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
  if (loading) return <main className="cr" role="status">{tr('Загружаем прогресс OSS…', 'Loading OSS progress…')}</main>
  if (unit && !isUnit(unit)) return <Navigate to={base} replace/>
  const gameRefresh=phase+':'+p.done.length+':'+JSON.stringify(p.answers)
  return <main className="cr oss" lang={language}>
    <div className={'cr-language-bar'+(unit?' cr-language-bar-narrow':'')}><CourseLanguage/></div>
    <div className={'cr-sync'+(unit?' cr-sync-narrow':'')}>
      {phase==='guest' && sessionUnavailable && <span role="status">{tr('Аккаунт временно недоступен. Прогресс сохраняется на этом устройстве. ', 'Your account is temporarily unavailable. Progress is saved on this device. ')}<button onClick={()=>window.location.reload()}>{tr('Повторить проверку', 'Check again')}</button></span>}
      {phase==='guest' && !sessionUnavailable && <span>{tr('Прогресс на этом устройстве · ', 'Progress on this device · ')}<a href={(import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com')+'/login?redirect='+encodeURIComponent(window.location.href)}>{tr('Войти для синхронизации', 'Sign in to sync')}</a></span>}
      {phase==='saved' && <span><Check size={15}/>{tr(' Сохранено в аккаунте', ' Saved to your account')}</span>}
      {phase==='saving' && <span>{tr('Синхронизируем прогресс…', 'Syncing progress…')}</span>}
      {phase==='offline' && <span role="alert">{tr('Нет связи с сервером. ', 'Unable to connect to the server. ')}<button onClick={store.reload}>{tr('Повторить', 'Retry')}</button></span>}
      {phase==='expired' && <span role="alert">{tr('Сеанс завершён. ', 'Session expired. ')}<button onClick={()=>window.location.reload()}>{tr('Обновить страницу', 'Reload page')}</button></span>}
      {temporary && phase!=='saved' && <span role="alert">{tr('Браузер не разрешил локальное сохранение.', 'Your browser blocked local storage.')}</span>}
      {canImport && <button onClick={()=>save(imported)}>{tr('Перенести гостевой прогресс с этого устройства', 'Import guest progress from this device')}</button>}
    </div>
    {!unit?<Overview p={p} save={save} gameRefresh={gameRefresh}/>:<div className="cr-read">
      <nav className="cr-between cr-nav">
        <Link to={base}><ArrowLeft size={17}/>{tr('Программа OSS', 'OSS syllabus')}</Link>
        <Link to={path('oral')}>{tr('Устный опрос', 'Oral practice')}</Link>
      </nav>
      {userId && <div className="cr-game-slot"><GameSummary compact refreshKey={gameRefresh}/></div>}
      {topic?<Reader key={unit} topic={topic} p={p} save={save}/>:
        unit==='oral'?<Oral key={unit+'-'+refresh} p={p} save={save}/>:<Practice key={unit+'-'+refresh} p={p} save={save} unit={unit}/>}
    </div>}
  </main>
}

export default function OssPage() {
  const {tr}=useLearningLanguage()
  const {user,loading,sessionUnavailable}=useAuth()
  if (loading) return <main className="cr" role="status">{tr('Открываем курс…', 'Opening the course…')}</main>
  return <Course key={user?.id ?? 'guest'} userId={user?.id} sessionUnavailable={sessionUnavailable}/>
}
