const number = new Intl.NumberFormat('ru-RU')
export const xpText = (xp: number) => number.format(xp) + ' XP'
const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Asia/Almaty' })
const englishDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Almaty' })
export const gameDate = (date: number, english = false) => (english ? englishDate : dateFormatter).format(date)
