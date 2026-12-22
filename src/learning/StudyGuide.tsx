import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock3, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PublicCourseId } from './publicCourses'
import { premiumPreviews } from './premium/preview'
import { useLearningLanguage } from './language'
import './study-guide.css'

type Milestone = {
  label: string
  skill: string
  completed: number
  total: number
  href: string
}

type Recommendation = {
  title: string
  description: string
  href: string
  action: string
}

const fullCourse = {
  oss: ['От расследования инцидентов до настройки защиты ОС', 'From incident investigation to OS hardening'],
  cryptography: ['От AES и RSA до защищённых соединений TLS', 'From AES and RSA to secure TLS connections'],
} as const

export function StudyTrail({course, milestones}: {course: PublicCourseId; milestones: Milestone[]}) {
  const {tr} = useLearningLanguage()
  const paidLessons = premiumPreviews[course].reduce((total, week) => total + week.lessons.length, 0)
  return <section className="cr-trail" aria-label={tr('Маршрут обучения', 'Learning path')}>
    <div className="cr-trail-heading">
      <h2>{tr('Твой маршрут', 'Your learning path')}</h2>
      <span>{tr('Урок → практика → проверка знаний', 'Lesson → practice → knowledge check')}</span>
    </div>
    <div className="cr-trail-grid">
      {milestones.map(milestone => {
        const finished = milestone.completed === milestone.total
        return <Link key={milestone.label} to={milestone.href} className={'cr-milestone'+(finished?' cr-milestone-done':'')}>
          <div className="cr-milestone-top"><span>{milestone.label}</span>{finished ? <CheckCircle2 aria-label={tr('Все уроки этапа пройдены', 'All lessons completed')} size={19}/> : <ChevronRight size={19} aria-hidden="true"/>}</div>
          <strong>{milestone.skill}</strong>
          <div className="cr-milestone-progress"><span>{tr(`${milestone.completed} из ${milestone.total} уроков`, `${milestone.completed} of ${milestone.total} lessons`)}</span><progress aria-label={tr(`Прогресс: ${milestone.label}`, `Progress: ${milestone.label}`)} value={milestone.completed} max={milestone.total}/></div>
        </Link>
      })}
      <Link className="cr-milestone cr-milestone-premium" to={`/courses/${course}/premium`}>
        <div className="cr-milestone-top"><span>{tr('Недели 3-10', 'Weeks 3-10')}</span><ArrowRight size={19} aria-hidden="true"/></div>
        <strong>{tr(fullCourse[course][0], fullCourse[course][1])}</strong>
        <div className="cr-milestone-progress"><span>{tr(`${paidLessons} уроков · полный курс`, `${paidLessons} lessons · full course`)}</span></div>
      </Link>
    </div>
  </section>
}

export function StudyCoach({recommendation, completed, totalLessons, answered, correct, totalQuestions, children}: {
  recommendation: Recommendation
  completed: number
  totalLessons: number
  answered: number
  correct: number
  totalQuestions: number
  children?: ReactNode
}) {
  const {tr} = useLearningLanguage()
  const accuracy = answered ? Math.round(100*correct/answered) : null
  return <section className="cr-coach" aria-label={tr('План обучения и прогресс', 'Study plan and progress')}>
    <div className="cr-coach-task">
      <p className="cr-coach-label"><Target size={17} aria-hidden="true"/> {tr('Рекомендуем сейчас', 'Recommended next')}</p>
      <h2>{recommendation.title}</h2>
      <p>{recommendation.description}</p>
      <Link to={recommendation.href} className="cr-btn">{recommendation.action}<ArrowRight size={16}/></Link>
    </div>
    <div className="cr-coach-stats">
      <h2>{tr('Мой прогресс', 'My progress')}</h2>
      <div className="cr-coach-stat"><span><BookOpen size={17} aria-hidden="true"/> {tr('Уроки', 'Lessons')}</span><strong>{completed} / {totalLessons}</strong></div>
      <progress aria-label={tr('Уроки', 'Lessons')} value={completed} max={totalLessons}/>
      <div className="cr-coach-stat"><span><CheckCircle2 size={17} aria-hidden="true"/> {tr('Ответы', 'Answers')}</span><strong>{answered} / {totalQuestions}</strong></div>
      <progress aria-label={tr('Ответы', 'Answers')} value={answered} max={totalQuestions}/>
      <div className="cr-coach-accuracy"><span>{tr('Точность ответов', 'Answer accuracy')}</span><strong>{accuracy === null ? tr('Пока нет ответов', 'No answers yet') : `${accuracy}%`}</strong></div>
      <p>{tr('По последним сохранённым ответам.', 'Based on your most recent saved answers.')}</p>
    </div>
    {children && <div className="cr-coach-tools">{children}</div>}
    <p className="cr-coach-habit"><Clock3 size={16} aria-hidden="true"/> {tr('Выдели 10-15 минут, реши задачу и возвращайся к сложным вопросам на следующий день.', 'Spend 10-15 minutes on a problem and revisit difficult questions the next day.')}</p>
  </section>
}
