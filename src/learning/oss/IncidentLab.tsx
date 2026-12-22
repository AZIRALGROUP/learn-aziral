import { useState } from 'react'
import { ArrowRight, Check, CheckCircle2, FileSearch, RotateCcw, X } from 'lucide-react'
import { incidents } from './labs'
import { useLearningLanguage } from '../language'
import { localizeIncident } from './en-content'

export function IncidentLab({ topic }: { topic: string }) {
  const {english,tr}=useLearningLanguage()
  const original = incidents[topic]
  const incident = original && english ? localizeIncident(topic, original) : original
  const [stage, setStage] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [tried, setTried] = useState<number[]>([])
  const [firstTry, setFirstTry] = useState(0)

  if (!incident) return null

  const scenario = incident.stages[stage]
  const selected = choice === null ? undefined : scenario?.decisions[choice]

  function select(index: number) {
    if (choice !== null || tried.includes(index)) return
    if (scenario.decisions[index].correct && tried.length === 0) setFirstTry(n => n + 1)
    setChoice(index)
    setTried(previous => [...previous, index])
  }

  function advance() {
    if (!selected?.correct) {
      setChoice(null)
      return
    }
    setStage(stage + 1)
    setChoice(null)
    setTried([])
  }

  function restart() {
    setStage(0)
    setChoice(null)
    setTried([])
    setFirstTry(0)
  }

  return <section className="oss-lab" aria-label={incident.title}>
    <div className="oss-lab-head">
      <span><FileSearch size={17}/>{tr(' Разбор инцидента', ' Incident walkthrough')}</span>
      <span>{scenario ? tr('Решение ', 'Decision ') + (stage + 1) + tr(' из ', ' of ') + incident.stages.length : tr('Завершено', 'Complete')}</span>
    </div>
    <h2>{incident.title}</h2>
    <p>{incident.mission}</p>
    <div className="oss-lab-progress" role="progressbar" aria-label={tr('Этапы практикума', 'Simulation stages')}
      aria-valuemin={0} aria-valuemax={incident.stages.length} aria-valuenow={Math.min(stage, incident.stages.length)}>
      {incident.stages.map((_, i) => <span key={i} className={i < stage ? 'complete' : i === stage ? 'active' : ''}/>)}
    </div>
    {scenario ? <>
      <div className="oss-evidence">
        <div><span className="oss-signal"/>{tr(' Материалы дела ', ' Case evidence ')}<small>{tr('СИМУЛЯЦИЯ', 'SIMULATION')}</small></div>
        <pre>{scenario.evidence}</pre>
      </div>
      <h3>{scenario.question}</h3>
      <div className="oss-decisions">
        {scenario.decisions.map((decision, i) => {
          const wasWrong = tried.includes(i) && !decision.correct
          return <button key={i} type="button"
            onClick={() => select(i)} disabled={choice !== null || tried.includes(i)}
            className={choice === i && decision.correct ? 'right' : wasWrong ? 'wrong' : ''}>
            <span className="oss-decision-marker" aria-hidden="true">
              {choice === i && decision.correct ? <Check size={17}/> : wasWrong ? <X size={17}/> : String.fromCharCode(65 + i)}
            </span><span>{decision.label}</span>
          </button>
        })}
      </div>
      {selected && <div className={selected.correct ? 'oss-lab-feedback is-right' : 'oss-lab-feedback is-wrong'}>
        <div role="status">
          <strong>{selected.correct ? tr('Решение принято', 'Correct decision') : tr('Пересмотри решение', 'Reconsider your decision')}</strong>
          <p>{selected.feedback}</p>
        </div>
        <button className="cr-btn" type="button" onClick={advance}>
          {selected.correct ? stage === incident.stages.length - 1 ? tr('Подвести итог', 'View results') : tr('Следующее решение', 'Next decision') : tr('Попробовать ещё раз', 'Try again')} <ArrowRight size={17}/>
        </button>
      </div>}
    </> : <div className="oss-lab-result" role="status">
      <CheckCircle2 size={34}/>
      <div>
        <strong>{firstTry}{tr(' из ', ' of ')}{incident.stages.length}{tr(' решений с первой попытки', ' decisions correct on the first try')}</strong>
        <p>{incident.takeaway}</p>
        <button className="cr-plain" type="button" onClick={restart}><RotateCcw size={16}/>{tr(' Решить ещё раз', ' Run simulation again')}</button>
      </div>
    </div>}
  </section>
}
