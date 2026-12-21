import { read, sanitize, type Progress, type Run } from './course'

export const guestKey = 'aziral:oss:v1:guest'
type Snapshot = { userId:number, revision:number, progress:Progress }
type Phase = 'loading' | 'guest' | 'saving' | 'saved' | 'offline' | 'expired'
type State = { progress:Progress, phase:Phase, temporary:boolean, refresh:number }
const equal = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b)

function mergeMap<T>(remote:Record<string,T>,local:Record<string,T>,base?:Record<string,T>) {
  const merged = {...remote}
  for (const key of Object.keys(local)) {
    if (base ? !equal(local[key],base[key]) : !(key in remote)) merged[key]=local[key]
  }
  return merged
}

// A quiz's order and picks are one attempt. Never concatenate unrelated attempts.
function compatible(a:Run,b:Run) {
  return equal(a.keys,b.keys) &&
    a.picks.slice(0,b.picks.length).every((pick,i)=>pick===b.picks[i])
}
function mergeRuns(remote:Progress['runs'],local:Progress['runs'],base?:Progress['runs']) {
  const result = {...remote}
  for (const [id,attempt] of Object.entries(local)) {
    const other = remote[id]
    if (base && equal(attempt,base[id])) continue
    if (!other || base && equal(other,base[id])) {
      result[id]=attempt
    } else if (compatible(other,attempt) && attempt.picks.length>other.picks.length) {
      // Both devices continued the same sequence of answers.
      result[id]=attempt
    }
    // If both attempted different sequences, keep the acknowledged server attempt.
  }
  return result
}

// Replay only changes since the last acknowledged snapshot. For a first-time
// import, existing account answers and attempts take precedence.
export function mergeProgress(remote:Progress,local:Progress,base?:Progress):Progress {
  const last = base && local.last!==base.last ? local.last : remote.last ?? local.last
  return sanitize({
    done:[...remote.done,...local.done],
    answers:mergeMap(remote.answers,local.answers,base?.answers),
    cards:mergeMap(remote.cards,local.cards,base?.cards),
    runs:mergeRuns(remote.runs,local.runs,base?.runs),
    last,
  })
}

async function request(userId:number,payload?:Snapshot):Promise<Snapshot> {
  const response=await fetch('/api/learning/oss',{
    method:payload?'PUT':'GET',
    credentials:'include',
    cache:'no-store',
    signal:AbortSignal.timeout(10000),
    ...(payload && {keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),
  })
  if (!response.ok) throw new Error(String(response.status))
  const data:Snapshot=await response.json()
  if (data.userId!==userId) throw new Error('403')
  if (!Number.isSafeInteger(data.revision) || data.revision<0 ||
      !Array.isArray(data.progress?.done) || !data.progress.answers ||
      !data.progress.cards || !data.progress.runs) throw new Error('invalid')
  return {...data,progress:sanitize(data.progress)}
}

export class OssProgress {
  private readonly key:string
  private readonly userId?:number
  private state:State
  private base?:Snapshot
  private running=false
  private listeners=new Set<()=>void>()

  constructor(userId?:number) {
    this.userId=userId
    this.key=userId ? 'aziral:oss:v1:'+userId : guestKey
    this.state={
      progress:read(this.key),phase:userId?'loading':'guest',temporary:false,refresh:0,
    }
    if (userId) {
      try {
        const saved=JSON.parse(localStorage.getItem(this.key) || '{}')?.synced
        if (saved?.userId===userId && Number.isSafeInteger(saved.revision) && saved.revision>=0) {
          this.base={userId,revision:saved.revision,progress:sanitize(saved.progress)}
        }
      } catch { /* Older clients cached just the progress. */ }
    }
  }

  get=()=>this.state
  subscribe=(listener:()=>void)=>{
    this.listeners.add(listener)
    return ()=>{this.listeners.delete(listener)}
  }

  private update(phase:Phase,progress=this.state.progress,refresh=false) {
    let temporary=false
    try { localStorage.setItem(this.key,JSON.stringify({...progress,synced:this.base})) }
    catch { temporary=true }
    this.state={phase,progress,temporary,refresh:this.state.refresh+Number(refresh)}
    this.listeners.forEach(listener=>listener())
  }

  save=(progress:Progress)=>{
    const clean=sanitize(progress)
    if (equal(this.state.progress,clean)) return
    this.update(this.userId?'saving':'guest',clean)
    void this.sync(!this.base)
  }

  visit=(unit:string)=>this.save({...this.state.progress,last:unit})
  reload=()=>{void this.sync(true)}

  private async sync(pull:boolean) {
    if (!this.userId || this.running) return
    this.running=true
    try {
      let conflicts=0
      while (true) {
        if (pull || !this.base) {
          const server=await request(this.userId)
          const local=this.state.progress
          // Revision zero means there is no OSS row yet. Any prior legacy
          // material can be superseded by this account's unsynced OSS edits.
          const base=this.base?.progress ?? (server.revision===0 ? sanitize() : undefined)
          const merged=mergeProgress(server.progress,local,base)
          this.base=server
          pull=false
          const dirty=!equal(merged,server.progress)
          if (!dirty || !equal(merged,local)) {
            const refresh=!equal(local.runs,merged.runs) ||
              !equal(local.answers,merged.answers) || !equal(local.cards,merged.cards)
            this.update(dirty?'saving':'saved',merged,refresh)
          }
          if (!dirty) return
        }
        const sent=this.state.progress
        try {
          this.base=await request(this.userId,{...this.base,progress:sent})
        } catch (e) {
          if (e instanceof Error && e.message==='409' && ++conflicts<=3) {
            pull=true
            continue
          }
          throw e
        }
        const pending=!equal(this.state.progress,sent)
        this.update(pending?'saving':'saved')
        if (!pending) return
      }
    } catch (e) {
      this.update(e instanceof Error && ['401','403'].includes(e.message)?'expired':'offline')
    } finally {
      this.running=false
    }
  }
}
