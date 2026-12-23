import { useViewState } from '../../../router.js'
import {
  TODAY_DAY,
  WEEK_END_HOUR,
  WEEK_START_HOUR,
  eventTypeAccent,
  weekDays,
} from '../../../data.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import './CalendarPage.css'

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const HOURS = Array.from(
  { length: WEEK_END_HOUR - WEEK_START_HOUR },
  (_, index) => WEEK_START_HOUR + index,
)

const VIEWS = [
  { id: 'week', label: 'Week' },
  { id: 'day', label: 'Day' },
]

export default function CalendarPage({ events }) {
  const [view, setView] = useViewState('week')
  const [day, setDay] = useViewState(TODAY_DAY)

  const eventsOf = (dayId) =>
    events
      .filter((event) => event.day === dayId)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))

  const selected = weekDays.find((item) => item.id === day)
  const dayEvents = eventsOf(day)

  return (
    <section className="calendar" data-view={view} aria-labelledby="calendar-title">
      <h2 id="calendar-title" className="sr-only">
        Timetable
      </h2>

      <div className="calendar__controls">
        <p className="calendar__range">26 – 30 Oct 2026</p>
        <div className="segments calendar__segments" role="group" aria-label="Display">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="segment"
              aria-pressed={item.id === view}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Week view: a CSS grid with a time column and five day columns. Two custom properties place an event: --start (minutes after 08:00) and --dur (duration). */}
      <div className="week" data-view-panel>
        <div className="week__head" aria-hidden="true">
          <span />
          {weekDays.map((item) => (
            <span key={item.id} className="week__daylabel" data-today={item.id === TODAY_DAY}>
              {item.label}
              {item.id === TODAY_DAY ? ' · today' : ''}
            </span>
          ))}
        </div>

        <div className="week__body">
          <div className="week__hours" aria-hidden="true">
            {HOURS.map((hour, index) => (
              <span key={hour} className="week__hour" style={{ '--n': index }}>
                {String(hour).padStart(2, '0')}:00
              </span>
            ))}
          </div>

          {weekDays.map((item) => (
            <ol
              key={item.id}
              className="week__day"
              data-today={item.id === TODAY_DAY}
              aria-label={`Events on ${item.long}`}
            >
              {eventsOf(item.id).map((event) => (
                <li
                  key={event.id}
                  className="event"
                  data-accent={eventTypeAccent[event.type]}
                  style={{
                    '--start': toMinutes(event.start) - WEEK_START_HOUR * 60,
                    '--dur': toMinutes(event.end) - toMinutes(event.start),
                  }}
                >
                  <span className="event__title">{event.title}</span>
                  <span className="event__details">
                    {event.type} · {event.place}
                  </span>
                  <span className="sr-only">
                    {event.start} to {event.end}
                  </span>
                </li>
              ))}
            </ol>
          ))}
        </div>
      </div>

      {/* Day view: the list of one day. The only view on a phone. */}
      <div className="day-view">
        <div className="tabs day-picker" role="group" aria-label="Choose a day">
          {weekDays.map((item) => (
            <button
              key={item.id}
              type="button"
              className="tab"
              aria-pressed={item.id === day}
              onClick={() => setDay(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="day-view__card" data-view-panel>
          <h3 className="day-view__title">
            {selected.long.charAt(0).toUpperCase() + selected.long.slice(1)}
            <span className="panel__meta"> · {dayEvents.length} events</span>
          </h3>
          <ul className="rows" aria-live="polite">
            {dayEvents.map((event) => (
              <li key={event.id} className="calendar-item">
                <p className="calendar-item__time">
                  <span className="calendar-item__start">{event.start}</span>
                  <span className="calendar-item__end">{event.end}</span>
                </p>
                <div className="calendar-item__content">
                  <h4 className="calendar-item__title">{event.title}</h4>
                  <p className="calendar-item__place">
                    <Icon name="pin" size={16} />
                    {event.place}
                  </p>
                </div>
                <span className="chip" data-accent={eventTypeAccent[event.type]}>
                  {event.type}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <AppLink to="/calendar/new" className="button button--primary calendar__new">
        New event
      </AppLink>
    </section>
  )
}
