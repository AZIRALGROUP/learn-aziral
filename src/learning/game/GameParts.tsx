import { useLearningLanguage } from '../language'
import { ArrowRight, BookOpen, Check, CircleAlert, Flame, LockKeyhole, ShieldCheck, Target, Trophy, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { GameAchievement, GameState, GameTask } from './useGame'
import { gameDate, xpText } from './format'

function dayWord(days: number, english: boolean) {
  if (english) return days === 1 ? 'day' : 'days'
  if (days % 100 >= 11 && days % 100 <= 14) return 'дней'
  if (days % 10 === 1) return 'день'
  if ([2, 3, 4].includes(days % 10)) return 'дня'
  return 'дней'
}

export function ProgressBar({ label, value, maximum }: { label: string; value: number; maximum: number }) {
  return <progress className="game-progress" aria-label={label} value={Math.max(0, Math.min(value, maximum))} max={Math.max(1, maximum)}/>
}

export function Level({ data }: { data: GameState }) {
  const { tr } = useLearningLanguage()
  return <div className="game-level">
    <div className="game-level-heading">
      <span className="game-emblem" aria-hidden="true"><Zap size={24} fill="currentColor"/></span>
      <div><span className="game-eyebrow">{tr('Твой уровень', 'Your level')}</span><strong>{tr('Уровень ', 'Level ')}{data.level}</strong></div>
      <div className="game-level-total"><span>{tr('Всего', 'Total')}</span><strong>{xpText(data.xp)}</strong></div>
    </div>
    <ProgressBar label={tr('Прогресс до следующего уровня', 'Progress to the next level')} value={data.levelXp} maximum={data.nextLevelXp}/>
    <div className="game-level-caption"><span>{xpText(data.levelXp)} {tr('из ', 'of ')}{xpText(data.nextLevelXp)}</span><span>{tr('До уровня ', 'Until level ')}{data.level + 1}</span></div>
  </div>
}

export function Streak({ data }: { data: GameState }) {
  const { english, tr } = useLearningLanguage()
  return <div className="game-streak">
    <span className="game-flame" aria-hidden="true"><Flame size={27} fill="currentColor"/></span>
    <div><div className="game-eyebrow">{tr('Серия обучения', 'Study streak')}</div><strong>{data.streak} {dayWord(data.streak, english)}</strong><small>{tr('Рекорд: ', 'Record: ')}{data.bestStreak} {dayWord(data.bestStreak, english)}</small></div>
  </div>
}

const taskNames: Record<string, string> = {
  'challenge-complete':'Answer all 5 daily questions',
  'challenge-correct':'Answer 3 daily questions correctly',
  'lesson':'Complete a new lesson',
}

const badgeNames: Record<string, [string, string]> = {
  'first-lesson':['First step','Complete your first lesson'],
  'ten-lessons':['Explorer','Complete 10 lessons'],
  'first-answer':['On target','Answer your first course question correctly'],
  'twenty-answers':['Knowledge builder','Answer 20 course questions correctly'],
  'daily-finish':['Daily challenge','Answer all five daily questions'],
  'streak-three':['In rhythm','Study for 3 days in a row'],
  'streak-seven':['Full week','Study for 7 days in a row'],
  'level-five':['Leveling up','Reach Level 5'],
}

export function TaskList({ tasks, summary = false }: { tasks: GameTask[]; summary?: boolean }) {
  const { english, tr } = useLearningLanguage()
  return <div className={'game-tasks'+(summary?' game-tasks-compact':'')}>
    {tasks.map(task => <div className={'game-task'+(task.completed?' game-task-done':'')} key={task.id}>
      <div className="game-task-icon" aria-hidden="true">{task.completed ? <Check size={19} strokeWidth={3}/> : task.id === 'lesson' ? <BookOpen size={19}/> : <Target size={19}/>}</div>
      <div className="game-task-content">
        <div className="game-task-title"><strong>{english ? taskNames[task.id] ?? task.title : task.title}</strong><span>{Math.min(task.progress,task.target)}/{task.target}</span></div>
        <ProgressBar label={english ? taskNames[task.id] ?? task.title : task.title} value={task.progress} maximum={task.target}/>
      </div>
      <div className="game-task-reward"><strong>+{xpText(task.reward)}</strong>{task.completed && <small>{tr('Получено', 'Earned')}</small>}</div>
    </div>)}
  </div>
}

export function Achievement({ achievement }: { achievement: GameAchievement }) {
  const { english, tr } = useLearningLanguage()
  const [title,description] = (english && badgeNames[achievement.id]) || [achievement.title,achievement.description]
  const earned = achievement.earnedAt !== null
  const Icon = /streak|day/.test(achievement.id) ? Flame : /lesson|book/.test(achievement.id) ? BookOpen : /crypt|oss|course/.test(achievement.id) ? ShieldCheck : Trophy
  return <article className={'game-achievement'+(earned?' game-achievement-earned':'')}>
    <div className="game-achievement-icon" aria-hidden="true"><Icon size={26}/></div>
    <div><h3>{title}</h3><p>{description}</p><span className="game-achievement-status">
      {earned ? <><Check size={14}/> {tr('Получено ', 'Earned ')}{gameDate(achievement.earnedAt!, english)}</> : <><LockKeyhole size={13}/> {tr('Ещё не получено', 'Not yet received.')}</>}
    </span></div>
  </article>
}

export function GameError({ error, retry }: { error: string; retry: () => void }) {
  const { tr } = useLearningLanguage()
  return <div role="alert" className="game-error"><CircleAlert size={18}/><p>{error}</p><button type="button" onClick={retry}>{tr('Обновить', 'Update')}</button></div>
}

export function GameLink({ children }: { children?: React.ReactNode }) {
  const {tr} = useLearningLanguage()
  return <Link className="game-link" to="/learning-game">{children ?? tr('Мои награды', 'My rewards')}<ArrowRight size={17} aria-hidden="true"/></Link>
}

export function SignInLink({ full = false }: { full?: boolean }) {
  const { tr } = useLearningLanguage()
  const site = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com'
  const redirect = new URL('/learning-game', window.location.origin).href
  return <a className={full?'game-primary':'game-link'} href={`${site}/login?redirect=${encodeURIComponent(redirect)}`}>{tr('Войти в аккаунт ', 'Log in to the account. ')}<ArrowRight size={17}/></a>
}
