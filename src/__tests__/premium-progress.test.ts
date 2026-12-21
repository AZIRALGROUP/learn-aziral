import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { PremiumProgress,buildSpec,mergeProgress } from '@/learning/premium/progress'
import type { Week } from '@/learning/premium/api'

const weeks:Week[]=[{week:3,title:'Fixture week',lessons:['fixture-one','fixture-two'].map(id=>({
  id,title:'Fixture lesson',intro:'Private fixture text',steps:['Step'],example:'Example',practice:'Practice',solution:'Answer',english:'English',
  questions:[{ask:'Private fixture question',options:['A','B','C'],correct:0,why:'Explanation'}],
}))}]
const spec=buildSpec(weeks)
type Progress=ReturnType<typeof spec.sanitize>
let remote:{userId:number,revision:number,progress:Progress}
const storage=new Map<string,string>()
const api=vi.fn(async (_url:string,init:RequestInit)=>{
  if (init.method==='PUT') {
    const sent=JSON.parse(String(init.body))
    if (sent.revision!==remote.revision) return new Response(null,{status:409})
    remote={...sent,revision:remote.revision+1}
  }
  return Response.json(remote)
})
beforeEach(()=>{
  remote={userId:7,revision:0,progress:spec.sanitize()}
  storage.clear()
  vi.stubGlobal('localStorage',{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)})
  vi.stubGlobal('fetch',api)
})
afterEach(()=>{vi.unstubAllGlobals();api.mockClear()})
const saved=(s:PremiumProgress)=>vi.waitFor(()=>expect(s.get().phase).toBe('saved'))
async function open() {
  const store=new PremiumProgress('oss',7,weeks)
  store.reload()
  await saved(store)
  return store
}

it('resumes paid progress on a new browser and stores only progress, never the curriculum',async()=>{
  const laptop=await open()
  laptop.save(spec.sanitize({done:['fixture-one'],answers:{'fixture-one-0':1},last:'quiz-fixture-one'}))
  await saved(laptop)
  expect([...storage.values()].join(' ')).not.toContain('Private fixture')
  storage.clear()
  const phone=await open()
  expect(phone.get().progress).toEqual(remote.progress)
  expect(phone.get().progress.last).toBe('quiz-fixture-one')
})

it('merges changes on two signed-in devices and respects a remote quiz restart',async()=>{
  const laptop=await open()
  const phone=await open()
  laptop.save(spec.sanitize({done:['fixture-one'],answers:{'fixture-one-0':1}}))
  await saved(laptop)
  phone.save(spec.sanitize({done:['fixture-two'],answers:{'fixture-two-0':0},last:'fixture-two'}))
  await saved(phone)
  expect(remote.progress.done).toEqual(['fixture-one','fixture-two'])
  expect(remote.progress.answers).toEqual({'fixture-one-0':1,'fixture-two-0':0})
  const current=remote.progress
  const restarted=spec.sanitize({...current,answers:{'fixture-two-0':0}})
  const merged=mergeProgress(spec,restarted,spec.sanitize({...current,last:'quiz-fixture-two'}),current)
  expect(merged.answers).toEqual({'fixture-two-0':0})
})

it('recovers an unsynced answer after reconnecting with its cached account revision',async()=>{
  const store=await open()
  api.mockRejectedValueOnce(new Error('offline'))
  store.save(spec.sanitize({answers:{'fixture-one-0':2},last:'quiz-fixture-one'}))
  await vi.waitFor(()=>expect(store.get().phase).toBe('offline'))
  await open()
  expect(remote.progress.answers).toEqual({'fixture-one-0':2})
})
