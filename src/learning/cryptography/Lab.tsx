import { useState } from 'react'
import './lab.css'

const weights = [128, 64, 32, 16, 8, 4, 2, 1]
const bits = (n: number) => n.toString(2).padStart(8, '0')
const wrap = (n: number) => ((n % 26) + 26) % 26
const letter = (n: number) => String.fromCharCode(65 + wrap(n))

function symbol(n: number) {
  if (n > 127) return 'вне ASCII'
  if (n < 32 || n === 127) return 'управляющий код'
  return n === 32 ? 'пробел' : String.fromCharCode(n)
}

function ByteLab({ xor }: { xor: boolean }) {
  const initial = xor ? 0 : 79
  const [value, setValue] = useState(initial)
  const [reverse, setReverse] = useState(false)
  const source = reverse ? 79 ^ value : 79
  const result = xor ? source ^ value : value
  const sum = weights.filter(w => value & w).join(' + ') || '0'
  return <>
    <h3>{xor ? 'Найди маску XOR'  : 'Преврати O в A'}</h3>
    <div>{xor ? 'Подбери маску, которая превратит O в A. Единица меняет бит, ноль оставляет как есть.' : 'Переключай биты, чтобы получить число 65.'}</div>
    <div className="cl-bits" role="group" aria-label={xor ? 'Биты маски' : 'Биты символа'}>
      {weights.map(w => (
        <button key={w} type="button" aria-label={'Вес ' + w} aria-pressed={!!(value & w)}
          onClick={() => { setValue(value ^ w); setReverse(false) }}>
          <span>{w}</span><strong>{value & w ? 1 : 0}</strong>
        </button>
      ))}
    </div>
    <output>
      {xor ? (
        <span className="cl-binary">
          {bits(source)} · {symbol(source)} ({source})<br />
          {bits(value)} · маска ({value})<br />
          <b>{bits(result)} · {symbol(result)} ({result})</b>
          {value === 14 && <span>{reverse ? 'Исходная буква восстановлена!' : 'Маска найдена! Примени XOR ещё раз.'}</span>}
        </span>
      ) : <>
        <span>{sum} = {value}</span>
        <b>{symbol(value)} · {bits(value)} · Hex {value.toString(16).toUpperCase().padStart(2, '0')}</b>
        {value === 65 && <span>Получилось! Включены только 64 и 1.</span>}
      </>}
    </output>
    <div className="cl-actions">
      {xor && <button type="button" onClick={() => setReverse(!reverse)}>Применить XOR ещё раз</button>}
      <button type="button" onClick={() => { setValue(initial); setReverse(false) }}>{xor ? 'Сбросить' : 'Вернуть O'}</button>
    </div>
  </>
}

function ModLab() {
  const [raw, setRaw] = useState('-3')
  const n = Number(raw)
  const valid = raw !== '' && Number.isSafeInteger(n) && Math.abs(n) <= 999999
  return <>
    <h3>Число на круге из 26 букв</h3>
    <label>Целое число
      <input type="number" min={-999999} max={999999} value={raw} aria-invalid={!valid}
        onChange={e => setRaw(e.target.value)} />
    </label>
    {valid ? <output>
      <span>{n} = 26 × ({Math.floor(n / 26)}) + {wrap(n)}</span>
      <b>Остаток {wrap(n)} → буква {letter(n)}</b>
      <span className="cl-wheel" aria-hidden="true">
        {[-2, -1, 0, 1, 2].map(i => <span key={i} data-current={i === 0}>{letter(n+i)}<small>{wrap(n+i)}</small></span>)}
      </span>
    </output> : <div role="alert">Введи целое число от -999999 до 999999.</div>}
  </>
}

function CaesarLab() {
  const [text, setText] = useState('HELLO')
  const [shift, setShift] = useState(3)
  const [decrypt, setDecrypt] = useState(false)
  const delta = decrypt ? -shift : shift
  const result = text.replace(/[A-Za-z]/g, c => letter(c.toUpperCase().charCodeAt(0) - 65 + delta))
  return <>
    <h3>Попробуй шифр Цезаря</h3>
    <label>Текст на латинице
      <input type="text" maxLength={100} spellCheck={false} value={text} onChange={e => setText(e.target.value)} />
    </label>
    <div className="cl-actions">
      <button type="button" aria-pressed={!decrypt} onClick={() => setDecrypt(false)}>Зашифровать</button>
      <button type="button" aria-pressed={decrypt} onClick={() => setDecrypt(true)}>Расшифровать</button>
    </div>
    <label>Ключ · {shift}
      <input type="range" min="0" max="25" value={shift} onChange={e => setShift(e.target.valueAsNumber)} />
    </label>
    <output>
      <span>A → {letter(delta)} · B → {letter(1+delta)} · Z → {letter(25+delta)}</span>
      <b>{/[a-zA-Z]/.test(text) ? result : 'Введи хотя бы одну латинскую букву'}</b>
    </output>
    <div>Меняются только буквы A-Z. Результат записывается заглавными.</div>
  </>
}

function AffineLab() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(8)
  const images = Array.from({length: 26}, (_, i) => wrap(a * i + b))
  const unique = new Set(images).size
  const collision = images.findIndex((value, index) => images.indexOf(value) !== index)
  const inverse = Array.from({length: 26}, (_, i) => i).find(i => wrap(a * i) === 1)
  return <>
    <h3>Построй обратимый шифр</h3>
    <div>Подбери множитель, при котором каждой букве соответствует свой шифросимвол.</div>
    <label>Множитель a · {a}<input type="range" min={1} max={25} value={a} onChange={e => setA(e.target.valueAsNumber)}/></label>
    <label>Сдвиг b · {b}<input type="range" min={0} max={25} value={b} onChange={e => setB(e.target.valueAsNumber)}/></label>
    <div className="cl-alphabet" aria-label="Пары исходных букв и шифросимволов">
      {images.map((value, i) => <div key={i} data-collision={images.indexOf(value) !== images.lastIndexOf(value)}><small>{letter(i)}</small><strong>{letter(value)}</strong></div>)}
    </div>
    <output>
      <b>{unique} из 26 уникальных символов</b>
      {collision < 0 ? <span>Шифр обратим. Обратный множитель к {a} равен {inverse}.</span> :
        <span>{letter(images.indexOf(images[collision]))} и {letter(collision)} превращаются в {letter(images[collision])}. Однозначная расшифровка невозможна.</span>}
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
  const [word, setWord] = useState('JELLY')
  const letters = word.toUpperCase().replace(/[^A-Z]/g, '')
  const shape = pattern(letters)
  const target = pattern('QBSST')
  return <>
    <h3>Дело о повторяющихся буквах</h3>
    <div>Перехвачено QBSST. Проверь свои гипотезы о возможном исходном слове.</div>
    <div className="cl-pattern" aria-label="Рисунок перехваченного слова">
      {Array.from('QBSST', (letter, i) => <div key={i}><strong>{letter}</strong><small>{target[i]}</small></div>)}
    </div>
    <label>Гипотеза на латинице
      <input type="text" maxLength={5} value={word} spellCheck={false} autoComplete="off" onChange={e => setWord(e.target.value)}/>
    </label>
    <div className="cl-pattern" aria-label="Рисунок твоей гипотезы">
      {Array.from(letters, (letter, i) => <div key={i}><strong>{letter}</strong><small>{shape[i]}</small></div>)}
    </div>
    <div className="cl-actions" aria-label="Другие гипотезы">
      {['SHEEP', 'HELLO', 'APPLE'].map(candidate => <button key={candidate} type="button" onClick={() => setWord(candidate)}>{candidate}</button>)}
    </div>
    <output>{letters.length !== 5 ? 'Введи пять латинских букв.' : shape.join() === target.join() ?
      <><b>Рисунки совпадают</b><span>Гипотеза возможна, но одного рисунка недостаточно для доказательства.</span></> :
      <><b>Рисунки различаются</b><span>При взаимно однозначной подстановке совпадения букв сохраняются.</span></>}
    </output>
  </>
}

function VigenereLab() {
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
    <h3>Один текст, разные сдвиги</h3>
    <label>Текст на латинице<input value={text} onChange={e => { setText(e.target.value); setFocus(0) }} maxLength={12} spellCheck={false}/></label>
    <label>Ключ на латинице<input value={key} onChange={e => setKey(e.target.value)} maxLength={8} spellCheck={false}/></label>
    <div className="cl-actions">
      <button type="button" aria-pressed={!decrypt} onClick={() => setDecrypt(false)}>Зашифровать</button>
      <button type="button" aria-pressed={decrypt} onClick={() => setDecrypt(true)}>Расшифровать</button>
    </div>
    {letters && secret ? <>
      <div className="cl-vigenere" role="group" aria-label="Выбери букву для разбора">
        {Array.from(letters, (c, i) => <button key={i} type="button" aria-pressed={i === active} aria-label={`Позиция ${i+1}, ${c}`} onClick={() => setFocus(i)}>
          <span>{c}</span><small>{secret[i % secret.length]}</small><strong>{result[i]}</strong>
        </button>)}
      </div>
      <output><span>Позиция {active+1} · ({letters.charCodeAt(active) - 65} {decrypt ? '−' : '+'} {shifts[active]}) mod 26 = {result.charCodeAt(active) - 65}</span>
        <b>{result}</b></output>
      <div className="cl-actions"><button type="button" onClick={() => { setText(result); setDecrypt(!decrypt); setFocus(0) }}>Обратить операцию</button></div>
    </> : <output>В тексте и ключе должна быть хотя бы одна латинская буква.</output>}
  </>
}

export function Lab({ id }: { id: string }) {
  const demo = id === 'ascii' || id === 'xor' ? <ByteLab key={id} xor={id === 'xor'} />
    : id === 'caesar' ? <CaesarLab /> : id === 'mod' ? <ModLab />
    : id === 'affine' ? <AffineLab /> : id === 'substitution' ? <SubstitutionLab />
    : id === 'vigenere' ? <VigenereLab /> : null
  return demo && <section className="crypto-lab" aria-label="Интерактивная лаборатория"><span className="cr-label">Интерактивная лаборатория</span>{demo}</section>
}
