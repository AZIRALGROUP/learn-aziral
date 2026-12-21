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
    description:'Operating System Security. Защита Ubuntu, уязвимости, вредоносное ПО, сети, экзамен и устный опрос.',
    lessons_count:31, duration:'2 недели',
  },
  {
    id:'cryptography', title:'Криптография',
    description:'Cryptography. Шифры, ключи, хеширование, AES, RSA, цифровые подписи и TLS. Теория, задачи и тесты.',
    lessons_count:18, duration:'10 недель',
  },
] as const).map((course):Course & {id:PublicCourseId}=>({
  ...course,price:0,category:'security',level:'beginner',
  instructor_name:'AZIRAL Learn',students_count:null,image:null,enrolled:0,
  avg_rating:null,rating_count:0,
}))

export function isPublicCourse(id:Course['id']):id is PublicCourseId {
  return id==='oss' || id==='cryptography'
}

export function matchingPublicCourses(filters:{category:string,level:string,search:string}) {
  const search=filters.search.trim().toLocaleLowerCase()
  return publicCourses.filter(course=>
    (filters.category==='all'||course.category===filters.category) &&
    (filters.level==='all'||course.level===filters.level) &&
    [course.title,course.description].join(' ').toLocaleLowerCase().includes(search)
  )
}
