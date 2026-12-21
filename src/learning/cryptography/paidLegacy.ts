import { premiumPreviews } from '../premium/preview'

// Keep progress earned before the paid curriculum moved to the server.
const paidLessons = new Map(premiumPreviews.cryptography.flatMap(w => w.lessons).map(l => [l.id,l.questionCount]))
export function paidCryptoUnit(unit?:string) {
  if (unit === 'test-keys') return 'week3'
  if (unit === 'test-trust') return 'week7'
  if (unit && paidLessons.has(unit)) return unit
}

export function archivePaidCrypto(key:string, data:{done?:string[],answers?:Record<string,number>,unit?:string}) {
  const done = Array.isArray(data?.done) ? data.done.filter(id=>paidLessons.has(id)) : []
  const answers:Record<string,number> = {}
  for (const [id,count] of paidLessons) {
    for (let i=0;i<count;i++) {
      const q=id+'-'+i
      const pick=data?.answers?.[q]
      if (pick!==undefined && [0,1,2].includes(pick)) answers[q]=pick
    }
  }
  const unit=paidCryptoUnit(data?.unit)
  if (!done.length && !Object.keys(answers).length && !unit) return
  const target=key.replace('crypto:v1','crypto:paid-legacy')
  const prior=JSON.parse(localStorage.getItem(target)||'{}')
  localStorage.setItem(target,JSON.stringify({
    done:[...new Set([...(prior.done || []),...done])],
    answers:{...prior.answers,...answers},
    unit:unit??prior.unit,
  }))
}
