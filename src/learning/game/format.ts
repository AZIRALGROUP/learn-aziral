const number = new Intl.NumberFormat('ru-RU')
export const xpText = (xp: number) => number.format(xp) + ' XP'
const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Asia/Almaty' })
export const gameDate = (date: number) => dateFormatter.format(date)
