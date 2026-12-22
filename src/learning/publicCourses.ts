import { premiumPreviews } from './premium/preview'

export type PublicCourseId = 'oss' | 'cryptography'
export type Course = {
  id: number | PublicCourseId
  title: string
  description: string
  price: number
  category: string
  level: string
  duration: string | null
  instructor_name: string
  students_count: number | null
  lessons_count: number
  image: string | null
  enrolled: number
  avg_rating: number | null
  rating_count: number
}

export const publicCourses = ([
  {
    id:'oss', title:'Безопасность ОС (OSS)',
    description:'Работай как аналитик: распознавай атаки, расследуй инциденты, разбирай сетевые события и защищай Ubuntu.',
    free_lessons:31, duration:'10 недель',
  },
  {
    id:'cryptography', title:'Криптография',
    description:'Разгадывай шифры и экспериментируй с алгоритмами. От XOR и Цезаря до AES, RSA, цифровых подписей и TLS.',
    free_lessons:10, duration:'10 недель',
  },
] as const).map((course):Course & {id:PublicCourseId,free_lessons:number}=>({
  ...course,lessons_count:course.free_lessons+premiumPreviews[course.id].reduce((sum,w)=>sum+w.lessons.length,0),price:1990,category:'security',level:'beginner',
  instructor_name:'AZIRAL Learn',students_count:null,image:null,enrolled:0,
  avg_rating:null,rating_count:0,
}))

export const englishCourseCopy = {
  oss: {
    title: 'Operating System Security (OSS)',
    description: 'Think like a security analyst. Investigate incidents, recognize attacks and learn to protect Ubuntu.',
    duration: '10 weeks',
  },
  cryptography: {
    title: 'Cryptography',
    description: 'Experiment with ciphers and learn how modern systems use AES, RSA, digital signatures and TLS.',
    duration: '10 weeks',
  },
}

export function isPublicCourse(id:Course['id']):id is PublicCourseId {
  return id==='oss' || id==='cryptography'
}

export function matchingPublicCourses(filters:{category:string,level:string,search:string,onlyFree?:boolean}) {
  const search=filters.search.trim().toLocaleLowerCase()
  return publicCourses.filter(course=>
    (!filters.onlyFree||course.price===0) &&
    (filters.category==='all'||course.category===filters.category) &&
    (filters.level==='all'||course.level===filters.level) &&
    [course.id,course.title,course.description,englishCourseCopy[course.id].title,englishCourseCopy[course.id].description].join(' ').toLocaleLowerCase().includes(search)
  )
}
