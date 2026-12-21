import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import OssPage from '@/learning/oss/OssPage'
import { bank, dueTopics, lessonById, mistakes, read, schedule, testKeys, topics } from '@/learning/oss/course'
import { CourseProgress } from '@/learning/cryptography/progress'
import { lessons } from '@/learning/cryptography/course'

vi.mock('@/app/contexts/AuthContext',()=>({useAuth:()=>({user:null,loading:false})}))
const key = 'aziral:oss:v1:guest'
const oldKey = 'aziral:crypto:v1:guest'
function open(unit:string) {
  render(<MemoryRouter initialEntries={['/courses/oss/'+unit]}><Routes>
    <Route path="/courses/oss/:unit?" element={<OssPage/>}/>
  </Routes></MemoryRouter>)
}
beforeEach(()=>{
  const storage = new Map<string,string>()
  vi.stubGlobal('localStorage',{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)})
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
})
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks()})

it('keeps the two subjects independent and migrates the old cases before the first crypto edit',()=>{
  localStorage.setItem(oldKey,JSON.stringify({done:['oss-risk','cia'],answers:{'oss-risk-0':1,'oss-risk-1':0,'cia-0':1}}))
  const crypto = new CourseProgress()
  expect(crypto.get().progress).toEqual({done:['cia'],answers:{'cia-0':1}})
  crypto.save({done:['cia','keys'],answers:{'cia-0':1}})
  const migrated = read(key)
  expect(migrated.done).toEqual(['oss-risk'])
  expect(migrated.answers['oss-risk-0']).toBe(0)
  expect(mistakes(migrated)).toEqual(['oss-risk-1'])
  expect(read('aziral:oss:v1:22').done).toEqual([])
  expect(lessons.some(l=>l.id.startsWith('oss-'))).toBe(false)
})

it('links every explanation back to a real lesson and uses distinct choices',()=>{
  expect(lessonById.size).toBe(topics.length)
  expect(new Set(bank.map(q=>q.key)).size).toBe(bank.length)
  expect(testKeys('exam')).toHaveLength(20)
  for (const q of bank) {
    expect(lessonById.has(q.topic),q.key).toBe(true)
    expect(new Set(q.options).size,q.ask).toBe(q.options.length)
    expect(q.why.length).toBeGreaterThan(15)
  }
})

it('resumes a shuffled exam without leaking corrections, then reviews only the missed question',()=>{
  open('exam')
  for(let i=0;i<20;i++){
    const title=screen.getByRole('heading',{level:1}).textContent
    const item=bank.find(q=>q.ask===title)!
    expect(screen.queryByText(item.why)).toBeNull()
    fireEvent.click(screen.getByText(item.options[i===0?1:0]))
    if (i===5) {
      expect(mistakes(read(key))).toEqual([])
      const pending=screen.getByRole('heading',{level:1}).textContent
      cleanup()
      open('exam')
      expect(screen.getByRole('heading',{level:1}).textContent).toBe(pending)
    }
  }
  expect(screen.getByText('Верно 19 из 20')).toBeInTheDocument()
  expect(mistakes(read(key))).toHaveLength(1)
  fireEvent.click(screen.getByText('Повторить ошибки · 1'))
  const item = bank.find(q=>q.ask===screen.getByRole('heading',{level:1}).textContent)!
  fireEvent.click(screen.getByText(item.options[0]))
  expect(screen.getByRole('status')).toHaveTextContent(item.why)
  expect(mistakes(read(key))).toEqual([])
  expect(localStorage.getItem(oldKey)).toBeNull()
})

it('resets the spacing after a forgotten card and returns it when due',()=>{
  const day=86400000
  const first=schedule(undefined,true,0)
  const second=schedule(first,true,day)
  expect(second.due).toBe(4*day)
  const retry=schedule(second,false,4*day)
  const p=read(key)
  p.cards.shell=retry
  expect(dueTopics(p,4*day+599999)).toEqual([])
  expect(dueTopics(p,4*day+600000)[0].id).toBe('shell')
  expect(schedule(retry,true,retry.due).due).toBe(retry.due+day)
})

it('lets an analyst reconsider a decision, solve both stages and then complete the original lesson',()=>{
  open('shell')
  const lab = screen.getByRole('region',{name:'Консоль Ubuntu: кто может изменить файл?'})
  expect(lab).toHaveTextContent('Материалы дела')
  fireEvent.click(screen.getByRole('button',{name:'Чтение и запись'}))
  expect(lab).toHaveTextContent('Пересмотри решение')
  fireEvent.click(screen.getByRole('button',{name:/Попробовать ещё раз/}))
  expect(screen.getByRole('button',{name:'Чтение и запись'})).toBeDisabled()
  fireEvent.click(screen.getByRole('button',{name:'Только чтение'}))
  fireEvent.click(screen.getByRole('button',{name:/Следующее решение/}))
  expect(lab).toHaveTextContent('Решение 2 из 2')
  fireEvent.click(screen.getByRole('button',{name:'Оставить права как есть и записать найденные события'}))
  fireEvent.click(screen.getByRole('button',{name:/Подвести итог/}))
  expect(lab).toHaveTextContent('1 из 2 решений с первой попытки')
  expect(read(key).done).not.toContain('shell')
  fireEvent.click(screen.getByRole('link',{name:/Завершить и проверить себя/}))
  expect(read(key).done).toContain('shell')
})
