import { useLearningLanguage } from '../language'
import { useState } from 'react'
import { CourseLanguage } from '../CourseLanguage'
import '../course.css'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, LockKeyhole, Target, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { Achievement, GameError, Level, ProgressBar, SignInLink, Streak, TaskList } from './GameParts'
import { gameDate, xpText } from './format'
import { useGame, type DailyQuestion, type GameState } from './useGame'
import './game.css'

function Courses() {
  const { tr } = useLearningLanguage()
  return <div className="game-courses">
    <Link to="/courses/oss" className="game-course-link"><BookOpen size={20}/><span><strong>{tr('Безопасность ОС', 'Operating System Security')}</strong><small>{tr('Продолжить курс ОСС', 'Continue the course of the OSS')}</small></span><ChevronRight size={20}/></Link>
    <Link to="/courses/cryptography" className="game-course-link"><BookOpen size={20}/><span><strong>{tr('Криптография', 'Cryptography')}</strong><small>{tr('Продолжить курс криптографии', 'Continue the cryptography course')}</small></span><ChevronRight size={20}/></Link>
  </div>
}

function Feedback({question}: {question: DailyQuestion}) {
  const { tr } = useLearningLanguage()
  const isCorrect = question.answer===question.correct
  return <div className={'game-feedback'+(isCorrect?' game-feedback-correct':'')} role="status">
    {isCorrect ? <CheckCircle2 size={22}/> : <X size={22}/>}
    <div><strong>{isCorrect?tr('Верный ответ. +5 XP', 'Right answer. +5 XP'):tr('Ответ сохранён', 'Answer saved.')}</strong><p>{question.explanation || (isCorrect ? tr('Отлично!', 'Great!') : tr('Попробуй применить полученные знания в курсе.', 'Try to apply the knowledge gained in the course.'))}</p></div>
  </div>
}

function DailyChallenge({data, submitting, onAnswer}: {data: GameState; submitting: boolean;onAnswer: (id: string, value: number)=>Promise<boolean>}) {
  const { english, tr } = useLearningLanguage()
  const {questions, answered, correct} = data.challenge
  const [viewed, setViewed] = useState<string | null>(null)
  const firstPending = questions.find(q=>q.answer===null)
  const selected = questions.find(q=>q.id===viewed && (q.answer!==null || q===firstPending))
  const canonical = selected || firstPending
  const question = canonical && english && canonical.en ? {...canonical, ...canonical.en} : canonical
  const index = canonical ? questions.indexOf(canonical) : -1
  const complete = answered===questions.length
  return <section className="game-card game-challenge" aria-labelledby="game-challenge-title">
    <div className="game-card-title">
      <span className="game-card-icon"><Target size={23}/></span>
      <div><h2 id="game-challenge-title">{tr('Блиц дня', 'Daily quiz')}</h2><p>{tr('5 вопросов по безопасности ОС и криптографии', '5 questions about OS security and cryptography')}</p></div>
      <strong className="game-score">{answered}/{questions.length}</strong>
    </div>
    <ProgressBar label={tr('Вопросов пройдено', 'Questions passed')} value={answered} maximum={questions.length}/>
    <div className="game-question-nav" aria-label={tr('Навигация по блицу', 'Blitz navigation')}>
      {questions.map((q,i)=><button key={q.id} type="button" aria-label={tr('Вопрос ', 'Question ')+(i+1)+(q.answer!==null?(q.answer===q.correct?tr(', верно', 'right'):tr(', неверно', 'wrongly')):'')} aria-current={question?.id===q.id?'step':undefined}
        disabled={submitting || (q.answer===null && q!==firstPending)} onClick={()=>setViewed(q.id)} className={q.answer!==null?(q.answer===q.correct?'game-dot-correct':'game-dot-wrong'):''}>
        {q.answer!==null?(q.answer===q.correct?<Check size={17}/>:<X size={17}/>):i+1}
      </button>)}
    </div>
    {question ? <>
      <div className="game-query">
        <div className="game-query-meta"><span>{question.course==='oss'?tr('Безопасность ОС', 'Operating System Security'):tr('Криптография', 'Cryptography')}</span><span>{tr('Вопрос ', 'Question ')}{index+1} {tr('из ', 'of ')}{questions.length}</span></div>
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
      {question.answer!==null && <><Feedback question={question}/><button className="game-primary game-next" type="button" onClick={()=>setViewed(firstPending?.id||null)}>{complete?tr('Посмотреть результат', 'See the results.'):tr('Следующий вопрос', 'Next question')}<ArrowRight size={18}/></button></>}
      {submitting && <p className="game-muted" role="status">{tr('Проверяем ответ…', 'Checking the answer...')}</p>}
    </> : complete ? <div className="game-completed">
      <span className="game-completed-icon"><Trophy size={31}/></span>
      <h3>{tr('Блиц дня завершён!', 'Daily quiz complete!')}</h3><p>{tr('Верных ответов ', 'Correct answers ')}{correct} {tr('из ', 'of ')}{questions.length}{tr('. Задания и XP обновлены.', '. Goals and XP updated.')}</p>
      <p className="game-muted">{tr('Новый блиц откроется завтра по времени Казахстана. Выбери номер вопроса, чтобы повторить разбор.', 'The next quiz opens at midnight Kazakhstan time. Select a question number to review the explanation.')}</p>
    </div> : <p className="game-muted">{tr('Задания на сегодня обновляются.', 'Tasks for today are being updated.')}</p>}
  </section>
}

function GameDashboard({userId}: {userId:number}) {
  const { english, tr } = useLearningLanguage()
  const {data,error,submitting,refresh,answer}=useGame(userId)
  if (!data) return <div className="game-card">{error?<GameError error={error} retry={()=>void refresh()}/>:<p role="status" className="game-muted">{tr('Загружаем задания и достижения…', 'Loading challenges and achievements…')}</p>}</div>
  const unlocked=data.achievements.filter(a=>a.earnedAt!==null).length
  const completedTasks=data.tasks.filter(task=>task.completed).length
  return <>
    <div className="game-daily-date"><CalendarDays size={20}/><strong>{gameDate(data.resetAt - 86_400_000, english)}</strong><span><Clock3 size={16}/> {tr('До 00:00 по Казахстану', 'Until midnight Kazakhstan time')}</span></div>
    <div className="game-stat-grid"><section className="game-card game-stat-card"><Level data={data}/></section><section className="game-card game-stat-card"><Streak data={data}/></section></div>
    {error && <GameError error={error} retry={()=>void refresh()}/>}
    <div className="game-main-grid">
      <DailyChallenge key={data.day} data={data} submitting={submitting} onAnswer={(id,value)=>answer(data.day,id,value)}/>
      <div className="game-right-column">
        <section className="game-card" aria-labelledby="game-tasks-title">
          <h2 id="game-tasks-title">{tr('Задания на сегодня', 'Today’s goals')}</h2>
          <div className="game-subline"><span>{completedTasks} {tr('из ', 'of ')}{data.tasks.length} {tr('выполнено', 'completed')}</span><strong>+{xpText(data.tasks.filter(t=>t.completed).reduce((sum,t)=>sum+t.reward,0))}</strong></div>
          <TaskList tasks={data.tasks}/>
        </section>
        <section className="game-card game-reward-card"><h2>{tr('Как заработать XP', 'How to earn XP')}</h2>
          <p><BookOpen size={18}/><span>{tr('Заверши новый урок', 'Complete a new lesson')}</span><strong>+20 XP</strong></p>
          <p><CheckCircle2 size={18}/><span>{tr('Дай впервые верный ответ в курсе', 'Answer a course question correctly for the first time')}</span><strong>+5 XP</strong></p>
          <p><Target size={18}/><span>{tr('Ответь верно в блице дня', 'Answer correctly in the daily quiz')}</span><strong>+5 XP</strong></p>
          <p><Trophy size={18}/><span>{tr('Выполни ежедневные задания', 'Complete daily goals')}</span><strong>{tr('Бонус XP', 'XP bonus')}</strong></p>
          <Courses/>
        </section>
      </div>
    </div>
    <section className="game-achievements-section" aria-labelledby="game-achievements-title">
      <div className="game-section-title"><div><h2 id="game-achievements-title">{tr('Достижения', 'Achievements')}</h2><p>{tr('Открывай новые награды за учебные привычки и знания.', 'Earn badges for knowledge and consistent study.')}</p></div><span>{unlocked} {tr('из ', 'of ')}{data.achievements.length}</span></div>
      <div className="game-achievement-grid">{data.achievements.map(a=><Achievement key={a.id} achievement={a}/>)}</div>
    </section>
  </>
}

export default function GamePage() {
  const { language, tr } = useLearningLanguage()
  const {user,loading}=useAuth()
  usePageTitle(tr('Ежедневные задания и достижения — AZIRAL Learn', 'Daily challenges and achievements - AZIRAL Learn'))
  return <main className="game-page" lang={language}>
    <div className="game-container">
      <div className="cr-language-bar"><CourseLanguage/></div>
      <Link className="game-back" to="/"><ArrowLeft size={17}/> {tr('Каталог курсов', 'Course catalogue')}</Link>
      <div className="game-page-title">
        <div><h1>{tr('Ежедневные задания', 'Daily challenges')}</h1><p>{tr('Закрепляй знания, сохраняй серию обучения и повышай свой уровень.', 'Review what you have learned, keep your streak, and level up.')}</p></div>
        <div className="game-title-emblem" aria-hidden="true"><Trophy size={34}/></div>
      </div>
      {loading ? <div role="status" className="game-card game-muted">{tr('Загружаем аккаунт…', 'Loading your account…')}</div> : user?<GameDashboard key={user.id} userId={user.id}/>:<>
        <section className="game-card game-sign-in"><span className="game-emblem"><LockKeyhole size={25}/></span><div><h2>{tr('Открой свои задания', 'Unlock your challenges')}</h2><p>{tr('Войди в аккаунт, чтобы получать XP за уроки, отвечать на вопросы дня и сохранять достижения на всех устройствах.', 'Sign in to earn XP, take the daily quiz, and keep achievements across devices.')}</p><SignInLink full/></div></section>
        <Courses/>
      </>}
    </div>
  </main>
}
