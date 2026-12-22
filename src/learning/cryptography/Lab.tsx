import { useLearningLanguage } from '../language'
import { useState } from 'react'
import './lab.css'

const weights = [128, 64, 32, 16, 8, 4, 2, 1]
const bits = (n: number) => n.toString(2).padStart(8, '0')
const wrap = (n: number) => ((n % 26) + 26) % 26
const letter = (n: number) => String.fromCharCode(65 + wrap(n))

function symbol(n: number, tr: (ru: string, en: string) => string) {
  if (n > 127) return tr('вне ASCII', 'outside ASCII')
  if (n < 32 || n === 127) return tr('управляющий код', 'control character')
  return n === 32 ? tr('пробел', 'space') : String.fromCharCode(n)
}

function ByteLab({ xor }: { xor: boolean }) {
  const { tr } = useLearningLanguage()
  const initial = xor ? 0 : 79
  const [value, setValue] = useState(initial)
  const [reverse, setReverse] = useState(false)
  const source = reverse ? 79 ^ value : 79
  const result = xor ? source ^ value : value
  const sum = weights.filter(w => value & w).join(' + ') || '0'
  return <>
    <h3>{xor ? tr('Найди маску XOR', 'Find the XOR mask')  : tr('Преврати O в A', 'Turn O into A')}</h3>
    <div>{xor ? tr('Подбери маску, которая превратит O в A. Единица меняет бит, ноль оставляет как есть.', 'Pick a mask that turns O into A. A 1 flips the bit. A 0 leaves it unchanged.') : tr('Переключай биты, чтобы получить число 65.', 'Switch the bits to get 65.')}</div>
    <div className="cl-bits" role="group" aria-label={xor ? tr('Биты маски', 'Mask bits') : tr('Биты символа', 'Symbol bits')}>
      {weights.map(w => (
        <button key={w} type="button" aria-label={tr('Вес ', 'Weight ') + w} aria-pressed={!!(value & w)}
          onClick={() => { setValue(value ^ w); setReverse(false) }}>
          <span>{w}</span><strong>{value & w ? 1 : 0}</strong>
        </button>
      ))}
    </div>
    <output>
      {xor ? (
        <span className="cl-binary">
          {bits(source)} · {symbol(source, tr)} ({source})<br />
          {bits(value)} {tr('· маска (', '· mask (')}{value})<br />
          <b>{bits(result)} · {symbol(result, tr)} ({result})</b>
          {value === 14 && <span>{reverse ? tr('Исходная буква восстановлена!', 'The original letter has been restored!') : tr('Маска найдена! Примени XOR ещё раз.', 'The mask is found! Apply XOR again.')}</span>}
        </span>
      ) : <>
        <span>{sum} = {value}</span>
        <b>{symbol(value, tr)} · {bits(value)} · Hex {value.toString(16).toUpperCase().padStart(2, '0')}</b>
        {value === 65 && <span>{tr('Получилось! Включены только 64 и 1.', 'It worked! Only 64 and 1 are on.')}</span>}
      </>}
    </output>
    <div className="cl-actions">
      {xor && <button type="button" onClick={() => setReverse(!reverse)}>{tr('Применить XOR ещё раз', 'Apply XOR again')}</button>}
      <button type="button" onClick={() => { setValue(initial); setReverse(false) }}>{xor ? tr('Сбросить', 'Reset') : tr('Вернуть O', 'Reset to O')}</button>
    </div>
  </>
}

function ModLab() {
  const { tr } = useLearningLanguage()
  const [raw, setRaw] = useState('-3')
  const n = Number(raw)
  const valid = raw !== '' && Number.isSafeInteger(n) && Math.abs(n) <= 999999
  return <>
    <h3>{tr('Число на круге из 26 букв', 'Number on a circle of 26 letters')}</h3>
    <label>{tr('Целое число\n      ', 'An integer\n      ')}<input type="number" min={-999999} max={999999} value={raw} aria-invalid={!valid}
        onChange={e => setRaw(e.target.value)} />
    </label>
    {valid ? <output>
      <span>{n} = 26 × ({Math.floor(n / 26)}) + {wrap(n)}</span>
      <b>{tr('Остаток ', 'Residue ')}{wrap(n)} {tr('→ буква ', 'letter ')}{letter(n)}</b>
      <span className="cl-wheel" aria-hidden="true">
        {[-2, -1, 0, 1, 2].map(i => <span key={i} data-current={i === 0}>{letter(n+i)}<small>{wrap(n+i)}</small></span>)}
      </span>
    </output> : <div role="alert">{tr('Введи целое число от -999999 до 999999.', 'Enter an integer from -999999 to 999999.')}</div>}
  </>
}

function CaesarLab() {
  const { tr } = useLearningLanguage()
  const [text, setText] = useState('HELLO')
  const [shift, setShift] = useState(3)
  const [decrypt, setDecrypt] = useState(false)
  const delta = decrypt ? -shift : shift
  const result = text.replace(/[A-Za-z]/g, c => letter(c.toUpperCase().charCodeAt(0) - 65 + delta))
  return <>
    <h3>{tr('Попробуй шифр Цезаря', 'Try Caesar\'s code.')}</h3>
    <label>{tr('Текст на латинице\n      ', 'Text in Latin\n      ')}<input type="text" maxLength={100} spellCheck={false} value={text} onChange={e => setText(e.target.value)} />
    </label>
    <div className="cl-actions">
      <button type="button" aria-pressed={!decrypt} onClick={() => setDecrypt(false)}>{tr('Зашифровать', 'Encrypt')}</button>
      <button type="button" aria-pressed={decrypt} onClick={() => setDecrypt(true)}>{tr('Расшифровать', 'Decipher')}</button>
    </div>
    <label>{tr('Ключ · ', 'Key? ')}{shift}
      <input type="range" min="0" max="25" value={shift} onChange={e => setShift(e.target.valueAsNumber)} />
    </label>
    <output>
      <span>A → {letter(delta)} · B → {letter(1+delta)} · Z → {letter(25+delta)}</span>
      <b>{/[a-zA-Z]/.test(text) ? result : tr('Введи хотя бы одну латинскую букву', 'Enter at least one Latin letter.')}</b>
    </output>
    <div>{tr('Меняются только буквы A-Z. Результат записывается заглавными.', 'Only the letters A-Z are changed.')}</div>
  </>
}

function AffineLab() {
  const { tr } = useLearningLanguage()
  const [a, setA] = useState(2)
  const [b, setB] = useState(8)
  const images = Array.from({length: 26}, (_, i) => wrap(a * i + b))
  const unique = new Set(images).size
  const collision = images.findIndex((value, index) => images.indexOf(value) !== index)
  const inverse = Array.from({length: 26}, (_, i) => i).find(i => wrap(a * i) === 1)
  return <>
    <h3>{tr('Построй обратимый шифр', 'Build a reversible code.')}</h3>
    <div>{tr('Подбери множитель, при котором каждой букве соответствует свой шифросимвол.', 'Choose a multiplier in which each letter corresponds to its cipher symbol.')}</div>
    <label>{tr('Множитель a · ', 'Multiplier a · ')}{a}<input type="range" min={1} max={25} value={a} onChange={e => setA(e.target.valueAsNumber)}/></label>
    <label>{tr('Сдвиг b · ', 'Shift b · ')}{b}<input type="range" min={0} max={25} value={b} onChange={e => setB(e.target.valueAsNumber)}/></label>
    <div className="cl-alphabet" aria-label={tr('Пары исходных букв и шифросимволов', 'Pairs of initial letters and cipher symbols')}>
      {images.map((value, i) => <div key={i} data-collision={images.indexOf(value) !== images.lastIndexOf(value)}><small>{letter(i)}</small><strong>{letter(value)}</strong></div>)}
    </div>
    <output>
      <b>{unique} {tr('из 26 уникальных символов', 'of 26 unique symbols')}</b>
      {collision < 0 ? <span>{tr('Шифр обратим. Обратный множитель к ', 'Reversible cipher. Reverse multiplier to ')}{a} {tr('равен ', 'equal ')}{inverse}.</span> :
        <span>{letter(images.indexOf(images[collision]))} {tr('и ', 'and ')}{letter(collision)} {tr('превращаются в ', 'turn into ')}{letter(images[collision])}{tr('. Однозначная расшифровка невозможна.', 'Unambiguous decoding is impossible.')}</span>}
    </output>
  </>
}

function pattern(word: string) {
  const distinct: string[] = []
  return Array.from(word, c => {
    if (!distinct.includes(c)) distinct.push(c)
    return distinct.indexOf(c) + 1
  })
}

function SubstitutionLab() {
  const { tr } = useLearningLanguage()
  const [word, setWord] = useState('JELLY')
  const letters = word.toUpperCase().replace(/[^A-Z]/g, '')
  const shape = pattern(letters)
  const target = pattern('QBSST')
  return <>
    <h3>{tr('Дело о повторяющихся буквах', 'Repeating letter case')}</h3>
    <div>{tr('Перехвачено QBSST. Проверь свои гипотезы о возможном исходном слове.', 'Intercepted by QBSST. Test your hypotheses about a possible source word.')}</div>
    <div className="cl-pattern" aria-label={tr('Рисунок перехваченного слова', 'Drawing of the intercepted word')}>
      {Array.from('QBSST', (letter, i) => <div key={i}><strong>{letter}</strong><small>{target[i]}</small></div>)}
    </div>
    <label>{tr('Гипотеза на латинице\n      ', 'Latin Hypothesis\n      ')}<input type="text" maxLength={5} value={word} spellCheck={false} autoComplete="off" onChange={e => setWord(e.target.value)}/>
    </label>
    <div className="cl-pattern" aria-label={tr('Рисунок твоей гипотезы', 'Drawing your hypothesis')}>
      {Array.from(letters, (letter, i) => <div key={i}><strong>{letter}</strong><small>{shape[i]}</small></div>)}
    </div>
    <div className="cl-actions" aria-label={tr('Другие гипотезы', 'Other hypotheses')}>
      {['SHEEP', 'HELLO', 'APPLE'].map(candidate => <button key={candidate} type="button" onClick={() => setWord(candidate)}>{candidate}</button>)}
    </div>
    <output>{letters.length !== 5 ? tr('Введи пять латинских букв.', 'Enter five Latin letters.') : shape.join() === target.join() ?
      <><b>{tr('Рисунки совпадают', 'Patterns match')}</b><span>{tr('Гипотеза возможна, но одного рисунка недостаточно для доказательства.', 'A hypothesis is possible, but one drawing is not enough to prove it.')}</span></> :
      <><b>{tr('Рисунки различаются', 'Patterns differ')}</b><span>{tr('При взаимно однозначной подстановке совпадения букв сохраняются.', 'With mutually unambiguous substitution, the coincidence of letters is preserved.')}</span></>}
    </output>
  </>
}

function VigenereLab() {
  const { tr } = useLearningLanguage()
  const [text, setText] = useState('ATTACK')
  const [key, setKey] = useState('BC')
  const [decrypt, setDecrypt] = useState(false)
  const letters = text.toUpperCase().replace(/[^A-Z]/g, '')
  const secret = key.toUpperCase().replace(/[^A-Z]/g, '')
  const [focus, setFocus] = useState(0)
  const shifts = Array.from(letters, (_, i) => secret ? secret.charCodeAt(i % secret.length) - 65 : 0)
  const result = Array.from(letters, (c, i) => letter(c.charCodeAt(0) - 65 + (decrypt ? -shifts[i] : shifts[i]))).join('')
  const active = Math.min(focus, letters.length - 1)
  return <>
    <h3>{tr('Один текст, разные сдвиги', 'One text, different shifts')}</h3>
    <label>{tr('Текст на латинице', 'Text in Latin')}<input value={text} onChange={e => { setText(e.target.value); setFocus(0) }} maxLength={12} spellCheck={false}/></label>
    <label>{tr('Ключ на латинице', 'The key is Latin.')}<input value={key} onChange={e => setKey(e.target.value)} maxLength={8} spellCheck={false}/></label>
    <div className="cl-actions">
      <button type="button" aria-pressed={!decrypt} onClick={() => setDecrypt(false)}>{tr('Зашифровать', 'Encrypt')}</button>
      <button type="button" aria-pressed={decrypt} onClick={() => setDecrypt(true)}>{tr('Расшифровать', 'Decipher')}</button>
    </div>
    {letters && secret ? <>
      <div className="cl-vigenere" role="group" aria-label={tr('Выбери букву для разбора', 'Choose a letter to parse.')}>
        {Array.from(letters, (c, i) => <button key={i} type="button" aria-pressed={i === active} aria-label={(tr('Позиция ', 'Position ') + String(i+1) + ', ' + String(c))} onClick={() => setFocus(i)}>
          <span>{c}</span><small>{secret[i % secret.length]}</small><strong>{result[i]}</strong>
        </button>)}
      </div>
      <output><span>{tr('Позиция ', 'Position ')}{active+1} · ({letters.charCodeAt(active) - 65} {decrypt ? '−' : '+'} {shifts[active]}) mod 26 = {result.charCodeAt(active) - 65}</span>
        <b>{result}</b></output>
      <div className="cl-actions"><button type="button" onClick={() => { setText(result); setDecrypt(!decrypt); setFocus(0) }}>{tr('Обратить операцию', 'Reverse the operation.')}</button></div>
    </> : <output>{tr('В тексте и ключе должна быть хотя бы одна латинская буква.', 'The text and key must contain at least one Latin letter.')}</output>}
  </>
}

export function Lab({ id }: { id: string }) {
  const { tr } = useLearningLanguage()
  const demo = id === 'ascii' || id === 'xor' ? <ByteLab key={id} xor={id === 'xor'} />
    : id === 'caesar' ? <CaesarLab /> : id === 'mod' ? <ModLab />
    : id === 'affine' ? <AffineLab /> : id === 'substitution' ? <SubstitutionLab />
    : id === 'vigenere' ? <VigenereLab /> : null
  return demo && <section className="crypto-lab" aria-label={tr('Интерактивная лаборатория', 'Interactive laboratory')}><span className="cr-label">{tr('Интерактивная лаборатория', 'Interactive laboratory')}</span>{demo}</section>
}
