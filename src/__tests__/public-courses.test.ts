import { expect, it } from 'vitest'
import { publicCourses, matchingPublicCourses } from '@/learning/publicCourses'
import { lessons as crypto } from '@/learning/cryptography/course'
import { premiumPreviews } from '@/learning/premium/preview'
import { topics as oss } from '@/learning/oss/course'

it('registers the two complete subjects as distinct courses in the catalog',()=>{
  expect(publicCourses.map(c=>c.id)).toEqual(['oss','cryptography'])
  expect(publicCourses.map(c=>c.free_lessons)).toEqual([oss.length,crypto.length])
  expect(publicCourses.map(c=>c.lessons_count)).toEqual(publicCourses.map(c=>c.free_lessons+premiumPreviews[c.id].flatMap(w=>w.lessons).length))
  expect(publicCourses.every(c=>c.price===1990 && c.category==='security')).toBe(true)
})

it('finds the courses by security category and their Russian and English terms',()=>{
  const defaults={category:'all',level:'all',search:''}
  const ids=(filters:Partial<typeof defaults>)=>matchingPublicCourses({...defaults,...filters}).map(c=>c.id)
  expect(ids({category:'security'})).toEqual(['oss','cryptography'])
  expect(ids({category:'mobile'})).toEqual([])
  expect(ids({level:'advanced'})).toEqual([])
  expect(ids({onlyFree:true})).toEqual([])
  expect(ids({search:'OSS'})).toEqual(['oss'])
  expect(ids({search:'cryptography'})).toEqual(['cryptography'])
  expect(ids({search:'КРИПТОГРАФИЯ'})).toEqual(['cryptography'])
})
