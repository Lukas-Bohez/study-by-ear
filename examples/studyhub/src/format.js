import { TODAY } from './data.js'

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

// "2026-11-12" and "17:00" become "Thu 12 Nov, 17:00", the same form as the existing deadlines.
export const formatDue = (date, time) => {
  const parts = dayFormat.formatToParts(new Date(`${date}T12:00:00`))
  const pick = (type) => parts.find((part) => part.type === type)?.value.replace('.', '') ?? ''
  return `${pick('weekday')} ${pick('day')} ${pick('month')}, ${time || '23:59'}`
}

// Has a deadline passed on the day of the demo (30 October 2026)?
export const isPast = (date, time) => new Date(`${date}T${time || '23:59'}:00`) < TODAY

// "09:30" becomes 570 minutes, so two times can be compared.
export const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export const initialsOf = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

// Does a text match a search? Every word has to occur in the fields (capitals do not matter).
export const matchesAll = (query, ...fields) => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = fields.join(' ').toLowerCase()
  return q.split(/\s+/).every((word) => haystack.includes(word))
}
