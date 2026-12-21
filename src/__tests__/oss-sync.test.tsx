import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { OssProgress, mergeProgress, guestKey } from '@/learning/oss/progress'
import { bank, read, sanitize, testKeys, type Progress } from '@/learning/oss/course'
import OssPage from '@/learning/oss/OssPage'

let remote:{userId:number,revision:number,progress:Progress}
const cache=new Map<string,string>()
const key='aziral:oss:v1:7'
const user={id:7}
vi.mock('@/app/contexts/AuthContext',()=>({useAuth:()=>({user,loading:false})}))
const server=vi.fn(async (_url:string,init:RequestInit)=>{
  if (init.method==='PUT') {
    const sent=JSON.parse(String(init.body))
    if (sent.userId!==remote.userId) return new Response(null,{status:403})
    if (sent.revision!==remote.revision) return new Response(null,{status:409})
    remote={...sent,revision:remote.revision+1}
  }
  return Response.json(remote)
})
beforeEach(()=>{
  remote={userId:7,revision:0,progress:sanitize()}
  cache.clear()
  vi.stubGlobal('localStorage',{getItem:(k:string)=>cache.get(k)??null,setItem:(k:string,v:string)=>cache.set(k,v)})
  vi.stubGlobal('fetch',server)
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
})
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks();server.mockClear()})

const saved=(store:OssProgress)=>vi.waitFor(()=>expect(store.get().phase).toBe('saved'))
async function load() {
  const store=new OssProgress(7)
  store.reload()
  await saved(store)
  return store
}
function open(unit='') {
  render(<MemoryRouter initialEntries={['/courses/oss/'+unit]}><Routes>
    <Route path="/courses/oss/:unit?" element={<OssPage/>}/>
  </Routes></MemoryRouter>)
}
const card={due:1797600000000,level:2}

it('automatically migrates this account’s local progress and resumes on a clean device',async()=>{
  const keys=[...testKeys('exam')!].reverse()
  const p=sanitize({done:['actors'],answers:{'actors-0':1},cards:{actors:card},runs:{exam:{keys,picks:[2,1]}},last:'exam'})
  cache.set(key,JSON.stringify(p))
  cache.set(guestKey,JSON.stringify({done:['shell']}))
  const laptop=await load()
  expect(remote.progress).toEqual(p)
  expect(laptop.get().progress).toEqual(p)
  cache.clear()
  const phone=await load()
  expect(phone.get().progress).toEqual(p)
  expect(remote.revision).toBe(1)
})

it('merges independent changes and protects a restart from a stale device',async()=>{
  const mac=await load()
  const phone=await load()
  const keys=[...testKeys('exam')!]
  mac.save({...mac.get().progress,done:['actors'],cards:{actors:card},runs:{exam:{keys,picks:[1,2]}},last:'exam'})
  await saved(mac)
  phone.save({...phone.get().progress,done:['shell'],answers:{'shell-0':0},last:'shell'})
  await saved(phone)
  expect(remote.progress.done).toEqual(['actors','shell'])
  expect(remote.progress.runs.exam.picks).toEqual([1,2])
  expect(remote.progress.cards.actors).toEqual(card)
  const stale=await load()
  phone.save({...phone.get().progress,runs:{exam:{keys:[...keys].reverse(),picks:[]}}})
  await saved(phone)
  stale.save({...stale.get().progress,answers:{'actors-1':0,'shell-0':0}})
  await saved(stale)
  expect(remote.progress.runs.exam.picks).toEqual([])
  expect(remote.progress.answers).toEqual({'shell-0':0,'actors-1':0})
})

it('queues answers while syncing and recovers pending edits after disconnected reload',async()=>{
  const mac=await load()
  mac.save({...mac.get().progress,done:['actors']})
  mac.save({...mac.get().progress,done:['actors','cia']})
  await saved(mac)
  server.mockRejectedValueOnce(new Error('offline'))
  mac.save({...mac.get().progress,cards:{cia:card},last:'oral'})
  await vi.waitFor(()=>expect(mac.get().phase).toBe('offline'))
  const reloaded=await load()
  expect(remote.progress.cards.cia).toEqual(card)
  expect(reloaded.get().progress.last).toBe('oral')
})

it('keeps guests local and does not import another account’s data',async()=>{
  const guest=new OssProgress()
  guest.save({...guest.get().progress,done:['cia']})
  expect(server).not.toHaveBeenCalled()
  remote={userId:8,revision:1,progress:sanitize({done:['xor','shell']})}
  const loggedIn=new OssProgress(7)
  loggedIn.reload()
  await vi.waitFor(()=>expect(loggedIn.get().phase).toBe('expired'))
  expect(loggedIn.get().progress.done).toEqual([])
})

it('merges a guest import without replacing the account’s corrected answers or active test',()=>{
  const keys=testKeys('exam')!
  const account=sanitize({done:['actors'],answers:{'actors-0':0},runs:{exam:{keys,picks:[1]}},last:'exam'})
  const guest=sanitize({done:['shell'],answers:{'actors-0':2,'shell-0':1},runs:{exam:{keys:[...keys].reverse(),picks:[0,0]}},last:'shell'})
  expect(mergeProgress(account,guest)).toEqual(sanitize({...account,done:['actors','shell'],answers:{'actors-0':0,'shell-0':1}}))
})

it('continues an exam on another device via the actual course UI',async()=>{
  const keys=[...testKeys('exam')!].reverse()
  remote.progress=sanitize({done:['actors'],runs:{exam:{keys,picks:[1,0]}},last:'exam'})
  remote.revision=1
  open()
  await screen.findByText('Сохранено в аккаунте')
  fireEvent.click(screen.getByRole('link',{name:'Продолжить',exact:true}))
  expect(await screen.findByText(bank.find(q=>q.key===keys[2])!.ask)).toBeInTheDocument()
  fireEvent.click(screen.getByText(bank.find(q=>q.key===keys[2])!.options[0]))
  await waitFor(()=>expect(remote.progress.runs.exam.picks).toEqual([1,0,0]))
  cleanup()
  cache.clear()
  open()
  await screen.findByText('Сохранено в аккаунте')
  fireEvent.click(screen.getByRole('link',{name:'Продолжить',exact:true}))
  expect(await screen.findByText(bank.find(q=>q.key===keys[3])!.ask)).toBeInTheDocument()
})

it('offers explicit guest import and keeps it after opening on a new device',async()=>{
  cache.set(guestKey,JSON.stringify(sanitize({done:['shell'],answers:{'shell-0':1}})))
  open()
  const importButton=await screen.findByRole('button',{name:'Перенести гостевой прогресс с этого устройства'})
  expect(remote.progress.done).toEqual([])
  fireEvent.click(importButton)
  await waitFor(()=>expect(remote.progress.done).toEqual(['shell']))
  expect(read(key).answers['shell-0']).toBe(1)
  cleanup()
  cache.clear()
  open()
  await screen.findByText('Сохранено в аккаунте')
  expect(screen.getByText('1 / 31')).toBeInTheDocument()
})
