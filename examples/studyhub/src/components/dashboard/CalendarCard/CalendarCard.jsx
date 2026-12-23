import { eventTypeAccent } from '../../../data.js'
import AppLink from '../../navigation/AppLink/AppLink.jsx'
import Icon from '../../ui/Icon/Icon.jsx'
import Panel from '../../layout/Panel/Panel.jsx'
import '../../../styles/Lists.css'

export default function CalendarCard({ items }) {
  return (
    <Panel
      id="calendar"
      title="Today"
      aside={
        <AppLink to="/calendar" className="panel__link">
          Fri 30 Oct · {items.length} events
        </AppLink>
      }
    >
      {items.length ? (
        <ul className="rows">
          {items.map((item) => (
            <li key={item.id} className="calendar-item">
              <p className="calendar-item__time">
                <span className="calendar-item__start">{item.start}</span>
                <span className="calendar-item__end">{item.end}</span>
              </p>
              <div className="calendar-item__content">
                <h3 className="calendar-item__title">{item.title}</h3>
                <p className="calendar-item__place">
                  <Icon name="pin" size={16} />
                  {item.place}
                </p>
              </div>
              <span className="chip" data-accent={eventTypeAccent[item.type]}>
                {item.type}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel__empty">No lessons found for this search.</p>
      )}
    </Panel>
  )
}
