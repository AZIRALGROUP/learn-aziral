import { ArrowRight, BookOpen, Check, CircleAlert, Flame, LockKeyhole, ShieldCheck, Target, Trophy, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { GameAchievement, GameState, GameTask } from './useGame'
import { gameDate, xpText } from './format'

function dayWord(days: number) {
  if (days % 100 >= 11 && days % 100 <= 14) return 'дней'
  if (days % 10 === 1) return 'день'
  if ([2, 3, 4].includes(days % 10)) return 'дня'
  return 'дней'
}

export function ProgressBar({ label, value, maximum }: { label: string; value: number; maximum: number }) {
  return <progress className="game-progress" aria-label={label} value={Math.max(0, Math.min(value, maximum))} max={Math.max(1, maximum)}/>
}

export function Level({ data }: { data: GameState }) {
  return <div className="game-level">
    <div className="game-level-heading">
      <span className="game-emblem" aria-hidden="true"><Zap size={24} fill="currentColor"/></span>
      <div><span className="game-eyebrow">Твой уровень</span><strong>Уровень {data.level}</strong></div>
      <div className="game-level-total"><span>Всего</span><strong>{xpText(data.xp)}</strong></div>
    </div>
    <ProgressBar label="Прогресс до следующего уровня" value={data.levelXp} maximum={data.nextLevelXp}/>
    <div className="game-level-caption"><span>{xpText(data.levelXp)} из {xpText(data.nextLevelXp)}</span><span>До уровня {data.level + 1}</span></div>
  </div>
}

export function Streak({ data }: { data: GameState }) {
  return <div className="game-streak">
    <span className="game-flame" aria-hidden="true"><Flame size={27} fill="currentColor"/></span>
    <div><div className="game-eyebrow">Серия обучения</div><strong>{data.streak} {dayWord(data.streak)}</strong><small>Рекорд: {data.bestStreak} {dayWord(data.bestStreak)}</small></div>
  </div>
}

export function TaskList({ tasks, summary = false }: { tasks: GameTask[]; summary?: boolean }) {
  return <div className={'game-tasks'+(summary?' game-tasks-compact':'')}>
    {tasks.map(task => <div className={'game-task'+(task.completed?' game-task-done':'')} key={task.id}>
      <div className="game-task-icon" aria-hidden="true">{task.completed ? <Check size={19} strokeWidth={3}/> : task.id === 'lesson' ? <BookOpen size={19}/> : <Target size={19}/>}</div>
      <div className="game-task-content">
        <div className="game-task-title"><strong>{task.title}</strong><span>{Math.min(task.progress,task.target)}/{task.target}</span></div>
        <ProgressBar label={task.title} value={task.progress} maximum={task.target}/>
      </div>
      <div className="game-task-reward"><strong>+{xpText(task.reward)}</strong>{task.completed && <small>Получено</small>}</div>
    </div>)}
  </div>
}

export function Achievement({ achievement }: { achievement: GameAchievement }) {
  const earned = achievement.earnedAt !== null
  const Icon = /streak|day/.test(achievement.id) ? Flame : /lesson|book/.test(achievement.id) ? BookOpen : /crypt|oss|course/.test(achievement.id) ? ShieldCheck : Trophy
  return <article className={'game-achievement'+(earned?' game-achievement-earned':'')}>
    <div className="game-achievement-icon" aria-hidden="true"><Icon size={26}/></div>
    <div><h3>{achievement.title}</h3><p>{achievement.description}</p><span className="game-achievement-status">
      {earned ? <><Check size={14}/> Получено {gameDate(achievement.earnedAt!)}</> : <><LockKeyhole size={13}/> Ещё не получено</>}
    </span></div>
  </article>
}

export function GameError({ error, retry }: { error: string; retry: () => void }) {
  return <div role="alert" className="game-error"><CircleAlert size={18}/><p>{error}</p><button type="button" onClick={retry}>Обновить</button></div>
}

export function GameLink({ children = 'Мои награды' }: { children?: React.ReactNode }) {
  return <Link className="game-link" to="/learning-game">{children}<ArrowRight size={17} aria-hidden="true"/></Link>
}

export function SignInLink({ full = false }: { full?: boolean }) {
  const site = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com'
  const redirect = new URL('/learning-game', window.location.origin).href
  return <a className={full?'game-primary':'game-link'} href={`${site}/login?redirect=${encodeURIComponent(redirect)}`}>Войти в аккаунт <ArrowRight size={17}/></a>
}
