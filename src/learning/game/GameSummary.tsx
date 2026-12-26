import { useLearningLanguage } from '../language'
import { useEffect } from 'react'
import { Flame, Trophy, Zap } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { GameError, GameLink, Level, ProgressBar, SignInLink, Streak, TaskList } from './GameParts'
import { useGame } from './useGame'
import { xpText } from './format'
import './game.css'

type Props = { compact?: boolean; refreshKey?: string | number; onXp?: (xp: number) => void }

function AccountSummary({u, compact, refreshKey, onXp}: Props & {u: number}) {
  const { tr } = useLearningLanguage()
  const {data, error, refresh} = useGame(u, refreshKey, compact)
  const xp = data?.xp
  useEffect(() => { if (xp !== undefined) onXp?.(xp) }, [onXp, xp])
  if (!data) return <section className={'game-summary'+(compact?' game-summary-small':'')} aria-label={tr('Награды за обучение', 'Training awards')}>
    {error ? <GameError error={error} retry={() => void refresh()}/> : <p className="game-muted" role="status">{tr('Загружаем награды…', 'Loading rewards…')}</p>}
  </section>

  const completed = data.tasks.filter(task=>task.completed).length
  if (compact) return <section className="game-summary game-summary-small" aria-label={tr('Награды за обучение', 'Training awards')}>
    <div className="game-quick-stats">
      <span className="game-quick-item"><Zap size={18} fill="currentColor" aria-hidden="true"/><strong>{xpText(data.xp)}</strong><small>{tr('Уровень ', 'Level. ')}{data.level}</small></span>
      <span className="game-quick-item"><Flame size={18} fill="currentColor" aria-hidden="true"/><strong>{data.streak}</strong><small>{tr('Дней подряд', 'Day streak')}</small></span>
      <span className="game-quick-item"><Trophy size={18} aria-hidden="true"/><strong>{completed}/{data.tasks.length}</strong><small>{tr('Заданий сегодня', 'Tasks today.')}</small></span>
    </div>
    <GameLink>{tr('Награды и задания', 'Awards and assignments')}</GameLink>
    {error && <GameError error={error} retry={() => void refresh()}/>}
  </section>

  return <section className="game-summary" aria-labelledby="game-overview-title">
    <div className="game-summary-title"><h2 id="game-overview-title">{tr('Твой учебный прогресс', 'Your learning progress')}</h2><GameLink>{tr('Все награды и задания', 'All awards and assignments')}</GameLink></div>
    <div className="game-summary-grid">
      <div className="game-summary-track">
        <Level data={data}/>
        <Streak data={data}/>
      </div>
      <div className="game-summary-tasks">
        <div className="game-task-heading"><h3>{tr('Сегодняшние задания', 'Today\'s assignments')}</h3><span>{completed} {tr('из ', 'of ')}{data.tasks.length}</span></div>
        <ProgressBar label={tr('Выполненные задания', 'Assignments completed')} value={completed} maximum={data.tasks.length}/>
        <TaskList tasks={data.tasks} summary/>
        <GameLink>{data.challenge.answered === data.challenge.questions.length ? tr('Посмотреть результаты', 'See the results.') : tr('Пройти блиц дня', 'Take the daily quiz')}</GameLink>
      </div>
    </div>
    {error && <GameError error={error} retry={() => void refresh()}/>}
  </section>
}

export function GameSummary({compact, refreshKey, onXp}: Props) {
  const { tr } = useLearningLanguage()
  const {user, loading} = useAuth()
  if (loading) return null
  if (!user) {
    if (compact) return null
    return <section className="game-summary game-guest-summary">
      <div className="game-emblem" aria-hidden="true"><Trophy size={25}/></div>
      <div><h2>{tr('Учись каждый день и получай XP', 'Study daily and earn XP')}</h2><p>{tr('Сохраняй уровни, серию обучения и достижения в своём аккаунте.', 'Keep levels, learning series, and achievements in your account.')}</p></div>
      <SignInLink/>
      <GameLink>{tr('Посмотреть задания', 'See the assignments.')}</GameLink>
    </section>
  }
  return <AccountSummary key={user.id} u={user.id} compact={compact} refreshKey={refreshKey} onXp={onXp}/>
}
