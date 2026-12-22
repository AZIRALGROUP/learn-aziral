import { useLearningLanguage } from '../language'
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

const englishPractice: Record<string, Pick<Challenge, 'choices' | 'hint' | 'placeholder'>> = {
  cia: {choices:['Confidentiality','Integrity','Availability'], hint:'Can you still open the file if you have the key?'},
  keys: {choices:['Yes, if the algorithm is unknown','No, the observer would get the key','Yes, if the message is short'], hint:'Could the observer decrypt the message after reading the key?'},
  auth: {choices:['Yes, the tag proves the author’s identity','Yes, if the tag is long','No, either person could have made the tag'], hint:'Both participants can compute the same tag.'},
  ascii: {placeholder:'Three weights separated by spaces', hint:'Compare 01001111 and 01000001. Find the three columns that changed.'},
  xor: {placeholder:'Four bits', hint:'Equal bits give 0. Different bits give 1. Compare each column.'},
  mod: {placeholder:'Remainder and letter', hint:'Find the greatest multiple of 26 that does not exceed 100. A has index 0.'},
  caesar: {placeholder:'Ciphertext', hint:'Add three to each letter. Wrap from Z back to A.'},
  affine: {choices:['Yes, the two inputs give different results','No, both inputs give 8'], hint:'Calculate (13 × 0 + 8) mod 26 and (13 × 2 + 8) mod 26.'},
  substitution: {choices:['Only XYYZ fits','Only XYZZ fits','Both fit'], hint:'The second and third letters in BOOK are identical. Where must the ciphertext repeat?'},
  vigenere: {placeholder:'Ciphertext', hint:'Repeat BC to get three letters. The shifts are 1, 2 and 1.'},
}

export function Recall({ lesson }: { lesson: Lesson }) {
  const { english, tr } = useLearningLanguage()
  const original = challenges[lesson.id]
  const challenge = original && english ? {...original, ...englishPractice[lesson.id]} : original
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
      <span className="cr-label">{tr('Практика · самопроверка', 'Practice · self-testing')}</span>
      {outcome === 'correct' && <span className="cl-solved"><Check size={16}/> {tr('Решено', 'Solved')}</span>}
    </div>
    <h2 id="crypto-recall-title">{tr('Твой ход', 'Your turn')}</h2>
    <p>{lesson.practice}</p>
    <form onSubmit={verify}>
      {challenge.choices ? <div className="cl-recall-options" role="group" aria-label={tr('Выбери свой ответ', 'Choose your answer.')}>
        {challenge.choices.map((option, i) => <button type="button" key={option}
          aria-pressed={selected === i} disabled={done} onClick={() => { setSelected(i); setOutcome(null) }}>
          {option}
        </button>)}
      </div> : <label className="cl-recall-field">{tr('Твой ответ\n        ', 'Your answer.\n        ')}<input value={response} onChange={e => { setResponse(e.target.value); setOutcome(null) }}
          placeholder={challenge.placeholder} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={done}/>
      </label>}
      {outcome === 'incorrect' && <p className="cl-recall-feedback cl-recall-incorrect" role="status">{tr('Пока не получилось. Проверь ход решения или воспользуйся подсказкой.', 'Check the progress of the decision or use a hint.')}</p>}
      {done && <div className="cl-recall-feedback" role="status"><strong>{outcome === 'correct' ? tr('Верно!', 'Right!') : tr('Разбор решения', 'Discussion of decision')}</strong><p>{lesson.solution}</p></div>}
      <div className="cl-recall-actions">
        {done ? <button type="button" className="cr-plain" onClick={retry}><RotateCcw size={16}/> {tr('Попробовать снова', 'Try again.')}</button> : <>
          <button className="cr-btn" type="submit" disabled={!canCheck}>{tr('Проверить ответ', 'Check answer')}</button>
          <button type="button" className="cr-plain" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={16}/> {tr('Подсказка', 'Hint')}</button>
          <button type="button" className="cr-plain cl-reveal" onClick={() => setReveal(true)}>{tr('Показать решение', 'Show solution')}</button>
        </>}
      </div>
      {hint && !done && <p className="cl-recall-hint">{challenge.hint}</p>}
    </form>
  </section>
}
