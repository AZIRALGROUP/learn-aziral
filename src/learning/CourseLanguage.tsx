import { useTranslation } from 'react-i18next'

export function CourseLanguage() {
  const { i18n } = useTranslation()
  if (!i18n.isInitialized) return null
  const english = i18n.language === 'en'
  return <div className="cr-language" role="group" aria-label={english ? 'Course language' : 'Язык курса'}>
    <button type="button" lang="ru" aria-pressed={!english} onClick={() => void i18n.changeLanguage('ru')}>Русский</button>
    <button type="button" lang="en" aria-pressed={english} onClick={() => void i18n.changeLanguage('en')}>English</button>
  </div>
}
