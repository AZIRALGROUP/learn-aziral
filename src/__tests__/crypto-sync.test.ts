import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CourseProgress, mergeProgress } from '@/learning/cryptography/progress'
import { sanitize, type Progress } from '@/learning/cryptography/course'

let remote: {userId:number; revision:number; progress:Progress}
const cache = new Map<string,string>()
const server = vi.fn(async (_url: string, init: RequestInit) => {
  if (init.method === 'PUT') {
    const sent = JSON.parse(String(init.body))
    if (sent.revision !== remote.revision) return new Response(null,{status:409})
    remote = {...sent, revision:remote.revision+1}
  }
  return Response.json(remote)
})
beforeEach(() => {
  remote = {userId:7, revision:0, progress:sanitize()}
  cache.clear()
  vi.stubGlobal('localStorage',{getItem:(k:string)=>cache.get(k),setItem:(k:string,v:string)=>cache.set(k,v)})
  vi.stubGlobal('fetch',server)
})
afterEach(() => {vi.unstubAllGlobals(); server.mockClear()})

const saved = (s:CourseProgress) => vi.waitFor(() => expect(s.get().phase).toBe('saved'))
async function load() {
  const store = new CourseProgress(7)
  store.reload()
  await saved(store)
  return store
}

it('migrates signed-in browser history once, not guest answers, and resumes from a second browser',async()=>{
  cache.set('aziral:crypto:v1:7',JSON.stringify({done:['keys'],answers:{'cia-0':1}}))
  cache.set('aziral:crypto:v1:guest',JSON.stringify({done:['xor'],answers:{'auth-0':0}}))
  const laptop = await load()
  expect(remote.progress.done).toEqual(['keys'])
  laptop.save({...laptop.get().progress,unit:'test-basics'})
  await saved(laptop)
  cache.clear()
  const mobile = await load()
  expect(mobile.get().progress).toEqual({done:['keys'],answers:{'cia-0':1},unit:'test-basics'})
  expect(remote.revision).toBe(2)
})

it('reconciles concurrent devices and does not resurrect reset answers',async()=>{
  const laptop = await load()
  const phone = await load()
  laptop.save({done:['ascii'],answers:{'cia-0':1},unit:'test-basics'})
  await saved(laptop)
  phone.save({done:['keys'],answers:{},unit:'xor'})
  await saved(phone)
  expect(remote.progress).toEqual({done:['keys','ascii'],answers:{'cia-0':1},unit:'xor'})
  laptop.save({done:['ascii'],answers:{},unit:'test-basics'})
  await saved(laptop)
  expect(remote.progress).toEqual({done:['keys','ascii'],answers:{},unit:'xor'})
  phone.reload()
  await vi.waitFor(()=>expect(phone.get().progress.answers).toEqual({}))
})

it('queues rapid edits, retries after a lost connection and restarts from the local copy',async()=>{
  const s = await load()
  s.save({done:['cia'],answers:{}})
  s.save({done:['cia','keys'],answers:{},unit:'auth'})
  await saved(s)
  expect(remote.revision).toBe(2)
  server.mockRejectedValueOnce(new Error('offline'))
  s.save({...remote.progress,unit:'mod'})
  await vi.waitFor(()=>expect(s.get().phase).toBe('offline'))
  await load()
  expect(remote.progress.unit).toBe('mod')
})

it('does not display another account’s snapshot and guests make no requests',async()=>{
  const guest = new CourseProgress()
  guest.save({done:['auth'],answers:{}})
  expect(server).not.toHaveBeenCalled()
  remote = {userId:8,revision:1,progress:{done:['xor'],answers:{}}}
  const s = new CourseProgress(7)
  s.reload()
  await vi.waitFor(()=>expect(s.get().phase).toBe('expired'))
  expect(s.get().progress.done).toEqual([])
})

it('prefers existing account answers on explicit guest import',()=>{
  const p = mergeProgress({done:['auth'],answers:{'cia-0':0}}, {done:['xor'],answers:{'cia-0':1,'cia-1':2}})
  expect(p).toEqual({done:['auth','xor'],answers:{'cia-0':0,'cia-1':2}})
})
