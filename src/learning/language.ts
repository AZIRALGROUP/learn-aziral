import { useTranslation } from 'react-i18next'

const englishText = (_ru: string, en: string) => en
const russianText: typeof englishText = ru => ru

export function useLearningLanguage() {
  const { i18n } = useTranslation()
  const english = i18n.language === 'en'
  return {english, language: english ? 'en' as const : 'ru' as const, tr: english ? englishText : russianText}
}
