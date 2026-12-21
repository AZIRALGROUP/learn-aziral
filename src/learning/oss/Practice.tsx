import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { base, dueTopics, lessonById, lookup, mistakes, next, path, schedule, sections, shuffle, testKeys, topics, type Session } from './course'

export function Practice({unit,p,save}:Session & {unit:string}) {
  const exam = unit==='exam'
  const review = unit==='review'
  const lesson = lessonById.get(unit.slice(5))
  const header = exam ? 'Пробный экзамен' : review ? 'Повторение ошибок' :
    lesson?.title ?? sections.find(s=>s.id===unit)?.name
  const [run,setRun] = useState(() => p.runs[unit] ?? {
    keys:shuffle(testKeys(unit) ?? mistakes(p)), picks:[] as number[],
  })
  const [feedback,setFeedback] = useState(false)
  const index = run.picks.length - Number(feedback)
  const key = run.keys[index]
  const q = lookup.get(key)
  const [orders,setOrders] = useState(() => run.keys.map(k => shuffle(lookup.get(k)!.options.map((_,i)=>i))))
  const correct = run.picks.filter(n=>n===0).length
  const errors = mistakes(p)
  const following = next(p)
  const examComplete = p.runs.exam?.picks.length === testKeys('exam')!.length
  const freeComplete = p.done.length === topics.length && !errors.length && examComplete && following === 'exam'
  const nextPath = freeComplete ? base+'/premium' : following === unit ? base : path(following)
  function answer(n:number) {
    if (feedback || !q) return
    const picks = [...run.picks,n]
    const updated = {...run,picks}
    const answers = {...p.answers}
    const complete = picks.length===run.keys.length
    if (!exam || complete) {
      if (exam) picks.forEach((v,i)=>{answers[run.keys[i]]=v})
      else answers[key]=n
    }
    const runs = {...p.runs}
    if (!review) runs[unit]=updated
    const progress = {...p, answers, runs}
    save({...progress, last:complete ? next(progress) : review ? p.last : unit})
    setRun(updated)
    setFeedback(!exam)
    if (exam) window.scrollTo(0,0)
  }
  function restart() {
    const keys = shuffle(review ? errors : run.keys)
    const updated = {keys,picks:[] as number[]}
    setOrders(keys.map(k => shuffle(lookup.get(k)!.options.map((_,i)=>i))))
    setRun(updated)
    if (!review) save({...p,runs:{...p.runs,[unit]:updated},last:unit})
    window.scrollTo(0,0)
  }
  if (!q) return <article className="cr-paper">
    <p className="cr-label">{header} · Итог</p>
    <h1>{run.keys.length ? 'Верно '+correct+' из '+run.keys.length : 'Ошибок нет'}</h1>
    {!!run.keys.length && <>
      <div className="oss-scorecard">
        <div><span>Точность</span><strong>{Math.round(correct/run.keys.length*100)}%</strong></div>
        <div><span>На повторение</span><strong>{run.keys.length-correct}</strong></div>
      </div>
      <progress aria-label="Точность ответов" value={correct} max={run.keys.length}/>
      <p>{correct === run.keys.length ? 'Отлично. Попробуй теперь объяснить тему своими словами.' :
        'Посмотри объяснения ниже, затем повтори ошибочные вопросы. Задача - понять ход рассуждения.'}</p>
    </>}
    <div className="cr-actions">
      {errors.length>0 && (review ?
        <button className="cr-btn" onClick={restart}>Повторить ошибки · {errors.length}</button> :
        <Link className="cr-btn" to={path('review')}>Повторить ошибки · {errors.length}</Link>)}
      {!review && <button className="cr-btn cr-light" onClick={restart}>Пройти заново</button>}
      <Link className="cr-plain" to={nextPath}>{freeComplete ? 'К неделям 3-10' : nextPath===base ? 'К программе' : 'Продолжить курс'} <ArrowRight size={17}/></Link>
    </div>
    {run.keys.map((k,i)=>{
      const item = lookup.get(k)!
      const pick = run.picks[i]
      return <details className="cr-review" key={k} open={pick!==0}>
        <summary>{pick===0?'Верно':'Ошибка'} · {item.ask}</summary>
        {pick!==0 && <p>Твой ответ - {item.options[pick]}</p>}
        <p><strong>{item.options[0]}</strong> · {item.why}</p>
        <Link to={path(item.topic)}>{lessonById.get(item.topic)?.title}</Link>
      </details>
    })}
  </article>
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{header}</span><strong>{index+1} / {run.keys.length}</strong></div>
    <progress aria-label="Ответы в попытке" value={run.picks.length} max={run.keys.length}/>
    {exam && <p>Выбери один ответ. Разбор откроется после последнего вопроса.</p>}
    <h1 lang={exam?'en':undefined} className="cr-question">{q.ask}</h1>
    <div className="cr-choices">
      {orders[index].map((n,i)=>{
        const right = feedback && n===0
        const wrong = feedback && n!==0 && run.picks[index]===n
        return <button key={key+n} disabled={feedback} onClick={()=>answer(n)}
          className={right?'right':wrong?'wrong':''}>
          <span>{String.fromCharCode(65+i)}</span>{q.options[n]}
          {right && <Check aria-label="Верный ответ"/>}{wrong && <X aria-label="Ошибка"/>}
        </button>
      })}
    </div>
    {feedback && <div className={'oss-quiz-feedback '+(run.picks[index]===0?'is-right':'is-wrong')} role="status">
      <p><strong>{run.picks[index]===0?'Верно. ':'Верный ответ - '+q.options[0]+'. '}</strong>{q.why}</p>
      <button className="cr-btn" onClick={()=>{setFeedback(false);window.scrollTo(0,0)}}>
        {index+1===run.keys.length?'Результаты':'Дальше'} <ArrowRight size={17}/>
      </button>
    </div>}
  </article>
}

export function Oral({p,save}:Session) {
  const [queue,setQueue] = useState(()=>{
    const due = dueTopics(p,Date.now())
    return due.length ? due : shuffle(topics.filter(t=>!p.cards[t.id]))
  })
  const [show,setShow] = useState(false)
  const topic = queue[0]
  function rate(recalled:boolean) {
    const card = schedule(p.cards[topic.id],recalled,Date.now())
    save({...p,cards:{...p.cards,[topic.id]:card}})
    setShow(false)
    setQueue(queue.slice(1))
    window.scrollTo(0,0)
  }
  if (!topic) {
    const soonest = Math.min(...Object.values(p.cards).map(c=>c.due))
    return <article className="cr-paper">
      <h1>Раунд завершён</h1>
      {Number.isFinite(soonest) && <p>Ближайшее повторение - {new Date(soonest).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}.</p>}
      <button className="cr-btn" onClick={()=>setQueue(shuffle(topics))}>Все карточки вперемешку</button>
      <Link className="cr-plain" to={base}>К программе</Link>
    </article>
  }
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">Устный опрос</span><strong>Осталось {queue.length}</strong></div>
    <h1 className="cr-question">{topic.oral}</h1>
    {!show ? <>
      <p>Ответь вслух за 30 секунд. Назови ключевой признак и приведи пример.</p>
      <button className="cr-btn" onClick={()=>setShow(true)}>Сверить ответ</button>
    </> : <>
      <p>{topic.answer}</p>
      <p lang="en">{topic.english}</p>
      <Link className="cr-plain" to={path(topic.id)}>Открыть урок</Link>
      <div className="cr-actions">
        <button className="cr-btn cr-light" onClick={()=>rate(false)}>Затрудняюсь · через 10 минут</button>
        <button className="cr-btn" onClick={()=>rate(true)}>Вспомнил</button>
      </div>
      <small>После верного ответа интервал растёт от одного дня до месяца.</small>
    </>}
  </article>
}
