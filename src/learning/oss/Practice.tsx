import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { useLearningLanguage } from '../language'
import { displayQuestion, displaySection, displayTopic } from './display'
import { base, dueTopics, lookup, mistakes, next, path, schedule, sections, shuffle, testKeys, topics, type Session } from './course'

export function Practice({unit,p,save}:Session & {unit:string}) {
  const {english,tr}=useLearningLanguage()
  const exam = unit==='exam'
  const review = unit==='review'
  const lesson = displayTopic(unit.slice(5),english)
  const section = sections.find(s=>s.id===unit)
  const header = exam ? tr('Пробный экзамен', 'Mock exam') : review ? tr('Повторение ошибок', 'Review mistakes') :
    lesson?.title ?? (section && displaySection(section,english).name)
  const [run,setRun] = useState(() => p.runs[unit] ?? {
    keys:shuffle(testKeys(unit) ?? mistakes(p)), picks:[] as number[],
  })
  const [feedback,setFeedback] = useState(false)
  const index = run.picks.length - Number(feedback)
  const key = run.keys[index]
  const q = displayQuestion(key,english)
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
    <p className="cr-label">{header}{tr(' · Итог', ' · Results')}</p>
    <h1>{run.keys.length ? tr('Верно ', 'Correct: ')+correct+tr(' из ', ' of ')+run.keys.length : tr('Ошибок нет', 'No mistakes')}</h1>
    {!!run.keys.length && <>
      <div className="oss-scorecard">
        <div><span>{tr('Точность', 'Accuracy')}</span><strong>{Math.round(correct/run.keys.length*100)}%</strong></div>
        <div><span>{tr('На повторение', 'To review')}</span><strong>{run.keys.length-correct}</strong></div>
      </div>
      <progress aria-label={tr('Точность ответов', 'Answer accuracy')} value={correct} max={run.keys.length}/>
      <p>{correct === run.keys.length ? tr('Отлично. Попробуй теперь объяснить тему своими словами.', 'Well done. Try explaining the topic in your own words.') :
        tr('Посмотри объяснения ниже, затем повтори ошибочные вопросы. Задача - понять ход рассуждения.', 'Read the explanations below and retry the questions you missed. Focus on how to arrive at the answer.')}</p>
    </>}
    <div className="cr-actions">
      {errors.length>0 && (review ?
        <button className="cr-btn" onClick={restart}>{tr('Повторить ошибки · ', 'Retry mistakes · ')}{errors.length}</button> :
        <Link className="cr-btn" to={path('review')}>{tr('Повторить ошибки · ', 'Retry mistakes · ')}{errors.length}</Link>)}
      {!review && <button className="cr-btn cr-light" onClick={restart}>{tr('Пройти заново', 'Try again')}</button>}
      <Link className="cr-plain" to={nextPath}>{freeComplete ? tr('К неделям 3-10', 'Explore weeks 3-10') : nextPath===base ? tr('К программе', 'Back to syllabus') : tr('Продолжить курс', 'Continue course')} <ArrowRight size={17}/></Link>
    </div>
    {run.keys.map((k,i)=>{
      const item = displayQuestion(k,english)!
      const pick = run.picks[i]
      return <details className="cr-review" key={k} open={pick!==0}>
        <summary>{pick===0?tr('Верно', 'Correct'):tr('Ошибка', 'Incorrect')} · {item.ask}</summary>
        {pick!==0 && <p>{tr('Твой ответ - ', 'Your answer - ')}{item.options[pick]}</p>}
        <p><strong>{item.options[0]}</strong> · {item.why}</p>
        <Link to={path(item.topic)}>{displayTopic(item.topic,english)?.title}</Link>
      </details>
    })}
  </article>
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{header}</span><strong>{index+1} / {run.keys.length}</strong></div>
    <progress aria-label={tr('Ответы в попытке', 'Answers in this attempt')} value={run.picks.length} max={run.keys.length}/>
    {exam && <p>{tr('Выбери один ответ. Разбор откроется после последнего вопроса.', 'Choose one answer. Explanations appear after the final question.')}</p>}
    <h1 lang={exam?'en':undefined} className="cr-question">{q.ask}</h1>
    <div className="cr-choices">
      {orders[index].map((n,i)=>{
        const right = feedback && n===0
        const wrong = feedback && n!==0 && run.picks[index]===n
        return <button key={key+n} disabled={feedback} onClick={()=>answer(n)}
          className={right?'right':wrong?'wrong':''}>
          <span>{String.fromCharCode(65+i)}</span>{q.options[n]}
          {right && <Check aria-label={tr('Верный ответ', 'Correct answer')}/>}{wrong && <X aria-label={tr('Ошибка', 'Incorrect')}/>}
        </button>
      })}
    </div>
    {feedback && <div className={'oss-quiz-feedback '+(run.picks[index]===0?'is-right':'is-wrong')} role="status">
      <p><strong>{run.picks[index]===0?tr('Верно. ', 'Correct. '):tr('Верный ответ - ', 'The correct answer is ')+q.options[0]+'. '}</strong>{q.why}</p>
      <button className="cr-btn" onClick={()=>{setFeedback(false);window.scrollTo(0,0)}}>
        {index+1===run.keys.length?tr('Результаты', 'Results'):tr('Дальше', 'Next')} <ArrowRight size={17}/>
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
  const {english,language,tr}=useLearningLanguage()
  const topic = queue[0] && displayTopic(queue[0].id,english)
  function rate(recalled:boolean) {
    if (!topic) return
    const card = schedule(p.cards[topic.id],recalled,Date.now())
    save({...p,cards:{...p.cards,[topic.id]:card}})
    setShow(false)
    setQueue(queue.slice(1))
    window.scrollTo(0,0)
  }
  if (!topic) {
    const soonest = Math.min(...Object.values(p.cards).map(c=>c.due))
    return <article className="cr-paper">
      <h1>{tr('Раунд завершён', 'Round complete')}</h1>
      {Number.isFinite(soonest) && <p>{tr('Ближайшее повторение - ', 'Next review - ')}{new Date(soonest).toLocaleString(language,{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}.</p>}
      <button className="cr-btn" onClick={()=>setQueue(shuffle(topics))}>{tr('Все карточки вперемешку', 'Shuffle all flashcards')}</button>
      <Link className="cr-plain" to={base}>{tr('К программе', 'Back to syllabus')}</Link>
    </article>
  }
  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{tr('Устный опрос', 'Oral practice')}</span><strong>{tr('Осталось ', 'Remaining: ')}{queue.length}</strong></div>
    <h1 className="cr-question">{topic.oral}</h1>
    {!show ? <>
      <p>{tr('Ответь вслух за 30 секунд. Назови ключевой признак и приведи пример.', 'Answer aloud in 30 seconds. Give the key point and an example.')}</p>
      <button className="cr-btn" onClick={()=>setShow(true)}>{tr('Сверить ответ', 'Check your answer')}</button>
    </> : <>
      <p>{topic.answer}</p>
      <p lang="en">{topic.english}</p>
      <Link className="cr-plain" to={path(topic.id)}>{tr('Открыть урок', 'Open lesson')}</Link>
      <div className="cr-actions">
        <button className="cr-btn cr-light" onClick={()=>rate(false)}>{tr('Затрудняюсь · через 10 минут', 'Still learning · review in 10 minutes')}</button>
        <button className="cr-btn" onClick={()=>rate(true)}>{tr('Вспомнил', 'Got it')}</button>
      </div>
      <small>{tr('После верного ответа интервал растёт от одного дня до месяца.', 'After a correct answer, the review interval grows from one day to a month.')}</small>
    </>}
  </article>
}
