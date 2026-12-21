import { useState } from 'react'
import { Check, Lightbulb, RotateCcw } from 'lucide-react'
import type { Lesson } from '../lesson'

type Challenge = {
  hint: string
  choices?: string[]
  correct?: number
  placeholder?: string
  check?: (response: string) => boolean
}

const compact = (response: string) => response.trim().toUpperCase().replace(/\s/g, '')
const challenges: Record<string, Challenge> = {
  cia: {
    choices: ['Конфиденциальность', 'Целостность', 'Доступность'], correct: 2,
    hint: 'Можно ли теперь открыть файл, даже если у тебя сохранился ключ?',
  },
  keys: {
    choices: ['Да, если алгоритм неизвестен', 'Нет, наблюдатель получит ключ', 'Да, если сообщение короткое'], correct: 1,
    hint: 'Сможет ли наблюдатель повторить действия друга, зная алгоритм и прочитав ключ?',
  },
  auth: {
    choices: ['Да, метка доказывает личность автора', 'Да, если она длинная', 'Нет, любой из двоих мог создать метку'], correct: 2,
    hint: 'Представь, что оба участника умеют вычислить одну и ту же метку.',
  },
  ascii: {
    placeholder: 'Три веса через пробел',
    check: response => response.trim().split(/[\s,;]+/).map(Number).sort((a,b) => a-b).join(',') === '2,4,8',
    hint: 'Сравни 01001111 и 01000001. Найди три изменившихся столбца.',
  },
  xor: {
    placeholder: 'Четыре бита', check: response => compact(response) === '1100',
    hint: 'Одинаковые биты дают 0, разные дают 1. Сравни каждый столбец.',
  },
  mod: {
    placeholder: 'Остаток и буква',
    check: response => ['22W','W22'].includes(compact(response).replace(/[,;:]/g,'')),
    hint: 'Найди наибольшее кратное 26, которое не превышает 100. A имеет номер 0.',
  },
  caesar: {
    placeholder: 'Шифртекст', check: response => compact(response) === 'CHEUD',
    hint: 'Прибавь три к каждой букве. Справа от Z снова начинается A.',
  },
  affine: {
    choices: ['Да, оба числа дают разные результаты', 'Нет, оба числа дают 8'], correct: 1,
    hint: 'Посчитай (13 × 0 + 8) mod 26 и (13 × 2 + 8) mod 26.',
  },
  substitution: {
    choices: ['Подходит только XYYZ', 'Подходит только XYZZ', 'Подходят оба'], correct: 0,
    hint: 'У BOOK вторая и третья буквы совпадают. Что должно совпадать в шифртексте?',
  },
  vigenere: {
    placeholder: 'Шифртекст', check: response => compact(response) === 'ACA',
    hint: 'Повтори BC до трёх букв. Сдвиги 1, 2 и 1.',
  },
}

export function Recall({ lesson }: { lesson: Lesson }) {
  const challenge = challenges[lesson.id]
  const [response, setResponse] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [outcome, setOutcome] = useState<'correct' | 'incorrect' | null>(null)
  const [hint, setHint] = useState(false)
  const [reveal, setReveal] = useState(false)
  if (!challenge) return null
  const done = outcome === 'correct' || reveal
  const canCheck = challenge.choices ? selected !== null : !!response.trim()
  function verify(event: React.FormEvent) {
    event.preventDefault()
    if (!canCheck || done) return
    const correct = challenge.check ? challenge.check(response) : selected === challenge.correct
    setOutcome(correct ? 'correct' : 'incorrect')
  }
  function retry() {
    setResponse(''); setSelected(null); setOutcome(null); setHint(false); setReveal(false)
  }
  return <section className="crypto-recall" aria-labelledby="crypto-recall-title">
    <div className="cl-recall-header">
      <span className="cr-label">Практика · самопроверка</span>
      {outcome === 'correct' && <span className="cl-solved"><Check size={16}/> Решено</span>}
    </div>
    <h2 id="crypto-recall-title">Твой ход</h2>
    <p>{lesson.practice}</p>
    <form onSubmit={verify}>
      {challenge.choices ? <div className="cl-recall-options" role="group" aria-label="Выбери свой ответ">
        {challenge.choices.map((option, i) => <button type="button" key={option}
          aria-pressed={selected === i} disabled={done} onClick={() => { setSelected(i); setOutcome(null) }}>
          {option}
        </button>)}
      </div> : <label className="cl-recall-field">Твой ответ
        <input value={response} onChange={e => { setResponse(e.target.value); setOutcome(null) }}
          placeholder={challenge.placeholder} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={done}/>
      </label>}
      {outcome === 'incorrect' && <p className="cl-recall-feedback cl-recall-incorrect" role="status">Пока не получилось. Проверь ход решения или воспользуйся подсказкой.</p>}
      {done && <div className="cl-recall-feedback" role="status"><strong>{outcome === 'correct' ? 'Верно!' : 'Разбор решения'}</strong><p>{lesson.solution}</p></div>}
      <div className="cl-recall-actions">
        {done ? <button type="button" className="cr-plain" onClick={retry}><RotateCcw size={16}/> Попробовать снова</button> : <>
          <button className="cr-btn" type="submit" disabled={!canCheck}>Проверить ответ</button>
          <button type="button" className="cr-plain" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={16}/> Подсказка</button>
          <button type="button" className="cr-plain cl-reveal" onClick={() => setReveal(true)}>Показать решение</button>
        </>}
      </div>
      {hint && !done && <p className="cl-recall-hint">{challenge.hint}</p>}
    </form>
  </section>
}
