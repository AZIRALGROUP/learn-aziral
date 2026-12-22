import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, LockKeyhole, Target, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { Achievement, GameError, Level, ProgressBar, SignInLink, Streak, TaskList } from './GameParts'
import { gameDate, xpText } from './format'
import { useGame, type DailyQuestion, type GameState } from './useGame'
import './game.css'

function Courses() {
  return <div className="game-courses">
    <Link to="/courses/oss" className="game-course-link"><BookOpen size={20}/><span><strong>Безопасность ОС</strong><small>Продолжить курс ОСС</small></span><ChevronRight size={20}/></Link>
    <Link to="/courses/cryptography" className="game-course-link"><BookOpen size={20}/><span><strong>Криптография</strong><small>Продолжить курс криптографии</small></span><ChevronRight size={20}/></Link>
  </div>
}

function Feedback({question}: {question: DailyQuestion}) {
  const isCorrect = question.answer===question.correct
  return <div className={'game-feedback'+(isCorrect?' game-feedback-correct':'')} role="status">
    {isCorrect ? <CheckCircle2 size={22}/> : <X size={22}/>}
    <div><strong>{isCorrect?'Верный ответ. +5 XP':'Ответ сохранён'}</strong><p>{question.explanation || (isCorrect ? 'Отлично!' : 'Попробуй применить полученные знания в курсе.')}</p></div>
  </div>
}

function DailyChallenge({data, submitting, onAnswer}: {data: GameState; submitting: boolean;onAnswer: (id: string, value: number)=>Promise<boolean>}) {
  const {questions, answered, correct} = data.challenge
  const [viewed, setViewed] = useState<string | null>(null)
  const firstPending = questions.find(q=>q.answer===null)
  const selected = questions.find(q=>q.id===viewed && (q.answer!==null || q===firstPending))
  const question = selected || firstPending
  const index = question ? questions.indexOf(question) : -1
  const complete = answered===questions.length
  return <section className="game-card game-challenge" aria-labelledby="game-challenge-title">
    <div className="game-card-title">
      <span className="game-card-icon"><Target size={23}/></span>
      <div><h2 id="game-challenge-title">Блиц дня</h2><p>5 вопросов по безопасности ОС и криптографии</p></div>
      <strong className="game-score">{answered}/{questions.length}</strong>
    </div>
    <ProgressBar label="Вопросов пройдено" value={answered} maximum={questions.length}/>
    <div className="game-question-nav" aria-label="Навигация по блицу">
      {questions.map((q,i)=><button key={q.id} type="button" aria-label={'Вопрос '+(i+1)+(q.answer!==null?(q.answer===q.correct?', верно':', неверно'):'')} aria-current={question?.id===q.id?'step':undefined}
        disabled={submitting || (q.answer===null && q!==firstPending)} onClick={()=>setViewed(q.id)} className={q.answer!==null?(q.answer===q.correct?'game-dot-correct':'game-dot-wrong'):''}>
        {q.answer!==null?(q.answer===q.correct?<Check size={17}/>:<X size={17}/>):i+1}
      </button>)}
    </div>
    {question ? <>
      <div className="game-query">
        <div className="game-query-meta"><span>{question.course==='oss'?'Безопасность ОС':'Криптография'}</span><span>Вопрос {index+1} из {questions.length}</span></div>
        <h3>{question.ask}</h3>
        <div className="game-options">
          {question.options.map((option,i)=>{
            const answeredQuestion=question.answer!==null
            const right=answeredQuestion && question.correct===i
            const wrong=answeredQuestion && question.answer===i && !right
            return <button key={i} type="button" className={'game-option'+(right?' game-option-correct':wrong?' game-option-wrong':'')} disabled={answeredQuestion || submitting}
              onClick={()=>{setViewed(question.id);void onAnswer(question.id,i)}}><span className="game-option-letter">{String.fromCharCode(65+i)}</span><span>{option}</span>{right?<CheckCircle2 size={20}/>:wrong?<X size={20}/>:null}</button>
          })}
        </div>
      </div>
      {question.answer!==null && <><Feedback question={question}/><button className="game-primary game-next" type="button" onClick={()=>setViewed(firstPending?.id||null)}>{complete?'Посмотреть результат':'Следующий вопрос'}<ArrowRight size={18}/></button></>}
      {submitting && <p className="game-muted" role="status">Проверяем ответ…</p>}
    </> : complete ? <div className="game-completed">
      <span className="game-completed-icon"><Trophy size={31}/></span>
      <h3>Блиц дня завершён!</h3><p>Верных ответов {correct} из {questions.length}. Задания и XP обновлены.</p>
      <p className="game-muted">Новый блиц откроется завтра по времени Казахстана. Выбери номер вопроса, чтобы повторить разбор.</p>
    </div> : <p className="game-muted">Задания на сегодня обновляются.</p>}
  </section>
}

function GameDashboard({userId}: {userId:number}) {
  const {data,error,submitting,refresh,answer}=useGame(userId)
  if (!data) return <div className="game-card">{error?<GameError error={error} retry={()=>void refresh()}/>:<p role="status" className="game-muted">Загружаем задания и достижения…</p>}</div>
  const unlocked=data.achievements.filter(a=>a.earnedAt!==null).length
  const completedTasks=data.tasks.filter(task=>task.completed).length
  return <>
    <div className="game-daily-date"><CalendarDays size={20}/><strong>{gameDate(data.resetAt - 86_400_000)}</strong><span><Clock3 size={16}/> До 00:00 по Казахстану</span></div>
    <div className="game-stat-grid"><section className="game-card game-stat-card"><Level data={data}/></section><section className="game-card game-stat-card"><Streak data={data}/></section></div>
    {error && <GameError error={error} retry={()=>void refresh()}/>}
    <div className="game-main-grid">
      <DailyChallenge key={data.day} data={data} submitting={submitting} onAnswer={(id,value)=>answer(data.day,id,value)}/>
      <div className="game-right-column">
        <section className="game-card" aria-labelledby="game-tasks-title">
          <h2 id="game-tasks-title">Задания на сегодня</h2>
          <div className="game-subline"><span>{completedTasks} из {data.tasks.length} выполнено</span><strong>+{xpText(data.tasks.filter(t=>t.completed).reduce((sum,t)=>sum+t.reward,0))}</strong></div>
          <TaskList tasks={data.tasks}/>
        </section>
        <section className="game-card game-reward-card"><h2>Как заработать XP</h2>
          <p><BookOpen size={18}/><span>Заверши новый урок</span><strong>+20 XP</strong></p>
          <p><CheckCircle2 size={18}/><span>Дай впервые верный ответ в курсе</span><strong>+5 XP</strong></p>
          <p><Target size={18}/><span>Ответь верно в блице дня</span><strong>+5 XP</strong></p>
          <p><Trophy size={18}/><span>Выполни ежедневные задания</span><strong>Бонус XP</strong></p>
          <Courses/>
        </section>
      </div>
    </div>
    <section className="game-achievements-section" aria-labelledby="game-achievements-title">
      <div className="game-section-title"><div><h2 id="game-achievements-title">Достижения</h2><p>Открывай новые награды за учебные привычки и знания.</p></div><span>{unlocked} из {data.achievements.length}</span></div>
      <div className="game-achievement-grid">{data.achievements.map(a=><Achievement key={a.id} achievement={a}/>)}</div>
    </section>
  </>
}

export default function GamePage() {
  const {user,loading}=useAuth()
  usePageTitle('Ежедневные задания и достижения — AZIRAL Learn')
  return <main className="game-page">
    <div className="game-container">
      <Link className="game-back" to="/"><ArrowLeft size={17}/> Каталог курсов</Link>
      <div className="game-page-title">
        <div><h1>Ежедневные задания</h1><p>Закрепляй знания, сохраняй серию обучения и повышай свой уровень.</p></div>
        <div className="game-title-emblem" aria-hidden="true"><Trophy size={34}/></div>
      </div>
      {loading ? <div role="status" className="game-card game-muted">Загружаем аккаунт…</div> : user?<GameDashboard key={user.id} userId={user.id}/>:<>
        <section className="game-card game-sign-in"><span className="game-emblem"><LockKeyhole size={25}/></span><div><h2>Открой свои задания</h2><p>Войди в аккаунт, чтобы получать XP за уроки, отвечать на вопросы дня и сохранять достижения на всех устройствах.</p><SignInLink full/></div></section>
        <Courses/>
      </>}
    </div>
  </main>
}
