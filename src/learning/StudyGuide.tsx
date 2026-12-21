import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock3, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PublicCourseId } from './publicCourses'
import { premiumPreviews } from './premium/preview'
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
  oss: 'От расследования инцидентов до настройки защиты ОС',
  cryptography: 'От AES и RSA до защищённых соединений TLS',
}

export function StudyTrail({course, milestones}: {course: PublicCourseId; milestones: Milestone[]}) {
  const paidLessons = premiumPreviews[course].reduce((total, week) => total + week.lessons.length, 0)
  return <section className="cr-trail" aria-label="Маршрут обучения">
    <div className="cr-trail-heading">
      <h2>Твой маршрут</h2>
      <span>Урок → практика → проверка знаний</span>
    </div>
    <div className="cr-trail-grid">
      {milestones.map(milestone => {
        const finished = milestone.completed === milestone.total
        return <Link key={milestone.label} to={milestone.href} className={'cr-milestone'+(finished?' cr-milestone-done':'')}>
          <div className="cr-milestone-top"><span>{milestone.label}</span>{finished ? <CheckCircle2 aria-label="Все уроки этапа пройдены" size={19}/> : <ChevronRight size={19} aria-hidden="true"/>}</div>
          <strong>{milestone.skill}</strong>
          <div className="cr-milestone-progress"><span>{milestone.completed} из {milestone.total} уроков</span><progress aria-label={`Прогресс: ${milestone.label}`} value={milestone.completed} max={milestone.total}/></div>
        </Link>
      })}
      <Link className="cr-milestone cr-milestone-premium" to={`/courses/${course}/premium`}>
        <div className="cr-milestone-top"><span>Недели 3-10</span><ArrowRight size={19} aria-hidden="true"/></div>
        <strong>{fullCourse[course]}</strong>
        <div className="cr-milestone-progress"><span>{paidLessons} уроков · полный курс</span></div>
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
  const accuracy = answered ? Math.round(100*correct/answered) : null
  return <section className="cr-coach" aria-label="План обучения и прогресс">
    <div className="cr-coach-task">
      <p className="cr-coach-label"><Target size={17} aria-hidden="true"/> Рекомендуем сейчас</p>
      <h2>{recommendation.title}</h2>
      <p>{recommendation.description}</p>
      <Link to={recommendation.href} className="cr-btn">{recommendation.action}<ArrowRight size={16}/></Link>
    </div>
    <div className="cr-coach-stats">
      <h2>Мой прогресс</h2>
      <div className="cr-coach-stat"><span><BookOpen size={17} aria-hidden="true"/> Уроки</span><strong>{completed} / {totalLessons}</strong></div>
      <progress aria-label="Уроки" value={completed} max={totalLessons}/>
      <div className="cr-coach-stat"><span><CheckCircle2 size={17} aria-hidden="true"/> Ответы</span><strong>{answered} / {totalQuestions}</strong></div>
      <progress aria-label="Ответы" value={answered} max={totalQuestions}/>
      <div className="cr-coach-accuracy"><span>Точность ответов</span><strong>{accuracy === null ? 'Пока нет ответов' : `${accuracy}%`}</strong></div>
      <p>По последним сохранённым ответам.</p>
    </div>
    {children && <div className="cr-coach-tools">{children}</div>}
    <p className="cr-coach-habit"><Clock3 size={16} aria-hidden="true"/> Выдели 10-15 минут, реши задачу и возвращайся к сложным вопросам на следующий день.</p>
  </section>
}
