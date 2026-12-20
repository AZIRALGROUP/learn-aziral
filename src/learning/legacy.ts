// Keep the old six case studies when a combined snapshot is first opened.
export const oldCases = ['oss-risk','oss-malware','oss-trust','oss-availability','oss-ip','oss-transport']
export function oldUnit(id?: string) {
  return id && (oldCases.includes(id) || id === 'test-threats' || id === 'test-network')
}

export function archiveCases(key: string, data: {done?: string[], answers?: Record<string, number>, unit?:string}) {
  const done = oldCases.filter(id => Array.isArray(data?.done) && data.done.includes(id))
  const answers: Record<string,number> = {}
  for (const id of oldCases) {
    for (const index of [0,1]) {
      const name = id + '-' + index
      const value = data?.answers?.[name]
      if (value !== undefined && [0,1,2].includes(value)) answers[name] = value
    }
  }
  if (!done.length && !Object.keys(answers).length && !oldUnit(data?.unit)) return
  const target = key.replace('crypto:v1','oss:archive')
  const prev = JSON.parse(localStorage.getItem(target) || '{}')
  localStorage.setItem(target, JSON.stringify({
    done: [...new Set([...(prev.done || []), ...done])],
    answers: {...prev.answers,...answers},
    unit: oldUnit(data.unit) ? data.unit : prev.unit,
  }))
}
