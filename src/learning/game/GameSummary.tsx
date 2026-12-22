import { useEffect } from 'react'
import { Flame, Trophy, Zap } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { GameError, GameLink, Level, ProgressBar, SignInLink, Streak, TaskList } from './GameParts'
import { useGame } from './useGame'
import { xpText } from './format'
import './game.css'

type Props = { compact?: boolean; refreshKey?: string | number; onXp?: (xp: number) => void }

function AccountSummary({u, compact, refreshKey, onXp}: Props & {u: number}) {
  const {data, error, refresh} = useGame(u, refreshKey)
  const xp = data?.xp
  useEffect(() => { if (xp !== undefined) onXp?.(xp) }, [onXp, xp])
  if (!data) return <section className={'game-summary'+(compact?' game-summary-small':'')} aria-label="Награды за обучение">
    {error ? <GameError error={error} retry={() => void refresh()}/> : <p className="game-muted" role="status">Загружаем награды…</p>}
  </section>

  const completed = data.tasks.filter(task=>task.completed).length
  if (compact) return <section className="game-summary game-summary-small" aria-label="Награды за обучение">
    <div className="game-quick-stats">
      <span className="game-quick-item"><Zap size={18} fill="currentColor" aria-hidden="true"/><strong>{xpText(data.xp)}</strong><small>Уровень {data.level}</small></span>
      <span className="game-quick-item"><Flame size={18} fill="currentColor" aria-hidden="true"/><strong>{data.streak}</strong><small>Дней подряд</small></span>
      <span className="game-quick-item"><Trophy size={18} aria-hidden="true"/><strong>{completed}/{data.tasks.length}</strong><small>Заданий сегодня</small></span>
    </div>
    <GameLink>Награды и задания</GameLink>
    {error && <GameError error={error} retry={() => void refresh()}/>}
  </section>

  return <section className="game-summary" aria-labelledby="game-overview-title">
    <div className="game-summary-title"><h2 id="game-overview-title">Твой учебный прогресс</h2><GameLink>Все награды и задания</GameLink></div>
    <div className="game-summary-grid">
      <div className="game-summary-track">
        <Level data={data}/>
        <Streak data={data}/>
      </div>
      <div className="game-summary-tasks">
        <div className="game-task-heading"><h3>Сегодняшние задания</h3><span>{completed} из {data.tasks.length}</span></div>
        <ProgressBar label="Выполненные задания" value={completed} maximum={data.tasks.length}/>
        <TaskList tasks={data.tasks} summary/>
        <GameLink>{data.challenge.answered === data.challenge.questions.length ? 'Посмотреть результаты' : 'Пройти блиц дня'}</GameLink>
      </div>
    </div>
    {error && <GameError error={error} retry={() => void refresh()}/>}
  </section>
}

export function GameSummary({compact, refreshKey, onXp}: Props) {
  const {user, loading} = useAuth()
  if (loading) return null
  if (!user) {
    if (compact) return null
    return <section className="game-summary game-guest-summary">
      <div className="game-emblem" aria-hidden="true"><Trophy size={25}/></div>
      <div><h2>Учись каждый день и получай XP</h2><p>Сохраняй уровни, серию обучения и достижения в своём аккаунте.</p></div>
      <SignInLink/>
      <GameLink>Посмотреть задания</GameLink>
    </section>
  }
  return <AccountSummary key={user.id} u={user.id} compact={compact} refreshKey={refreshKey} onXp={onXp}/>
}
