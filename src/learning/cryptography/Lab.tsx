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
  const initial = xor ? 14 : 79
  const [value, setValue] = useState(initial)
  const [reverse, setReverse] = useState(false)
  const source = reverse ? 79 ^ value : 79
  const result = xor ? source ^ value : value
  const sum = weights.filter(w => value & w).join(' + ') || '0'
  return <>
    <h3>{xor ? 'Измени маску XOR' : 'Преврати O в A'}</h3>
    <div>{xor ? 'Единица меняет бит, ноль оставляет как есть.' : 'Переключай биты, чтобы получить число 65.'}</div>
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

export function Lab({ id }: { id: string }) {
  const demo = id === 'ascii' || id === 'xor' ? <ByteLab key={id} xor={id === 'xor'} />
    : id === 'caesar' ? <CaesarLab /> : id === 'mod' ? <ModLab /> : null
  return demo && <section className="crypto-lab">{demo}</section>
}
