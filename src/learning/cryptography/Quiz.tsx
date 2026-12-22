import { useLearningLanguage } from '../language'
import { englishBlockTitle, englishQuestion } from './english'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { base, blocks, missed, path, type Block, type Progress, type Save } from './course'

export function Quiz({ block, progress, save }: { block?: Block; progress: Progress; save: Save }) {
  const {english, tr} = useLearningLanguage()
  const { answers } = progress
  const unit = block?.id ?? 'review'
  const [queue, setQueue] = useState(() => block?.questions ?? missed(progress))
  const [pending, setPending] = useState(() => block ? queue.filter(q => !(q.key in answers)) : queue)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const pendingQuestion = pending[index]
  const q = english && pendingQuestion ? englishQuestion(pendingQuestion) : pendingQuestion
  const position = queue.length - pending.length + index
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (index > 0) heading.current?.focus({preventScroll:true}) }, [index])
  const title = block ? (english ? englishBlockTitle(block) : block.title) : tr('Повторение ошибок', 'Review mistakes')
  const incorrect = queue.filter(item => item.correct !== answers[item.key])
  const next = block && blocks[blocks.indexOf(block) + 1]
  function answer(n: number) {
    if (choice !== null) return
    setChoice(n)
    save({ ...progress, unit, answers: { ...answers, [q.key]: n } })
  }
  function reset(errorsOnly: boolean) {
    const round = errorsOnly ? incorrect : (block?.questions ?? queue)
    if (!errorsOnly && block) {
      const rest = { ...answers }
      for (const item of round) delete rest[item.key]
      save({ ...progress, unit, answers: rest })
    }
    setQueue(round)
    setPending(round)
    setIndex(0)
    setChoice(null)
  }
  if (!q) return <article className="cr-paper">
    <p className="cr-label">{title}</p>
    <h1 ref={heading} tabIndex={-1}>{queue.length ? tr('Верно ', 'Correct: ') + (queue.length - incorrect.length) + tr(' из ', ' out of ') + queue.length : tr('Ошибок пока нет', 'No mistakes to review yet')}</h1>
    {!!queue.length && <div className="crypto-quiz-result">
      <strong className="cl-score">{Math.round(100 * (queue.length - incorrect.length) / queue.length)}%</strong>
      <progress aria-label={tr('Доля верных ответов', 'Share of correct answers')} value={queue.length - incorrect.length} max={queue.length}/>
      <p>{incorrect.length ? tr('Повтори сложные вопросы из разбора ниже. Затем проверь себя ещё раз.', 'Review the questions you missed below, then try them again.') : tr('Отличный результат! Попробуй объяснить ключевые понятия своими словами, прежде чем продолжить.', 'Great result! Before moving on, explain the key ideas in your own words.')}</p>
    </div>}
    <div className="cr-actions">
      {!!incorrect.length && <button className="cr-btn" onClick={() => reset(true)}>{tr('Повторить ошибки', 'Retry missed questions')} <RotateCcw size={16}/></button>}
      {block && <button className="cr-btn cr-light" onClick={() => reset(false)}>{tr('Пройти заново', 'Retake quiz')}</button>}
      <Link className="cr-btn" to={next ? path(next.lessons[0].id) : base}>{next ? tr('Следующая тема', 'Next topic') : tr('К программе', 'Back to syllabus')} <ArrowRight size={17}/></Link>
      {block === blocks.at(-1) && !incorrect.length && <Link className="cr-plain" to={base+'/premium'}>{tr('Открыть программу недель 3-10', 'Explore the syllabus for weeks 3-10')} <ArrowRight size={16}/></Link>}
    </div>
    {queue.map(item => english ? englishQuestion(item) : item).map(item => <details className="cr-review" key={item.key} open={answers[item.key] !== item.correct}>
      <summary>{answers[item.key] === item.correct ? '✓ ' : '✗ '}{item.ask}</summary>
      <p>{tr('Твой ответ - ', 'Your answer: ')}{item.options[answers[item.key]]}</p>
      <p>{tr('Верный ответ - ', 'Correct answer: ')}{item.options[item.correct]}. {item.why}</p>
      <Link to={path(item.lesson.id)}>{item.lesson.title}</Link>
    </details>)}
  </article>

  return <article className="cr-paper" aria-live="polite">
    <div className="cr-between"><span className="cr-label">{title}</span><span>{position + 1} / {queue.length}</span></div>
    <progress aria-label={tr('Вопросы', 'Questions')} value={position + Number(choice !== null)} max={queue.length}/>
    <h1 ref={heading} tabIndex={-1} className="cr-question">{q.ask}</h1>
    <div className="cr-choices">
      {q.options.map((text,n) => {
        const right = choice !== null && n === q.correct
        const wrong = choice === n && !right
        return <button key={q.key + n} disabled={choice !== null}
          className={right ? 'right' : wrong ? 'wrong' : ''} onClick={() => answer(n)}>
          <span>{String.fromCharCode(65 + n)}</span>{text}
          {right && <Check aria-label={tr('Верный ответ', 'Correct answer')}/>}{wrong && <X aria-label={tr('Ошибка', 'Incorrect answer')}/>}
        </button>
      })}
    </div>
    {choice !== null && <div role="status" className="crypto-quiz-feedback">
      <p><strong>{choice === q.correct ? tr('Верно. ', 'Correct. ') : tr('Правильный ответ - ', 'Correct answer: ') + q.options[q.correct] + '. '}</strong>{q.why}</p>
      <button className="cr-btn" onClick={() => {setIndex(index + 1); setChoice(null); window.scrollTo(0,0)}}>
        {index + 1 === pending.length ? tr('Результаты', 'Results') : tr('Следующий вопрос', 'Next question')} <ArrowRight size={17}/>
      </button>
    </div>}
  </article>
}
