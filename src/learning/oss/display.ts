import { lessonById, lookup, sections } from './course'
import { localizeExamExplanation, localizeTopic } from './en-content'

const englishSections = {
  week1: { name: 'OS security and CyberOps fundamentals', label: 'Week 1' },
  week2: { name: 'Threats, malware, and networks', label: 'Week 2' },
  'test-threats': { name: 'Threats in everyday situations', label: 'Practice' },
  'test-network': { name: 'Network scenarios', label: 'Practice' },
}

export function displaySection(section: typeof sections[number], english: boolean) {
  return english ? englishSections[section.id as keyof typeof englishSections] : section
}

export function displayTopic(id: string, english: boolean) {
  const topic = lessonById.get(id)
  return topic && english ? localizeTopic(topic) : topic
}

export function displayQuestion(key: string, english: boolean) {
  const question = lookup.get(key)
  if (!question || !english) return question
  if (key.startsWith('exam-')) return { ...question, why: localizeExamExplanation(question.why) }
  const index = Number(key.slice(question.topic.length + 1))
  const translated = displayTopic(question.topic, english)?.questions[index]
  if (!translated) return question
  const [ask, correct, firstAlternative, secondAlternative, why] = translated
  return { ...question, ask, options: [correct, firstAlternative, secondAlternative], why }
}
