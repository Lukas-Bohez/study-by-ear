import { paths } from '../../../router.js'
import AppLink from '../../navigation/AppLink/AppLink.jsx'
import Panel from '../../layout/Panel/Panel.jsx'
import '../../../styles/Lists.css'

export default function MessagesCard({ items, unread }) {
  return (
    <Panel
      id="messages"
      title="Messages"
      aside={
        <AppLink to="/messages?filter=unread" className="panel__link">
          {unread} unread
        </AppLink>
      }
    >
      <ul className="rows">
        {items.map((message) => (
          <li key={message.id} className="message" data-read={message.read}>
            <span className="message__avatar" aria-hidden="true">
              {message.initials}
            </span>
            <div className="message__content">
              <p className="message__head">
                <span className="message__sender">{message.sender}</span>
                <span className="message__time">{message.time}</span>
              </p>
              <p className="message__subject">
                <AppLink to={paths.message(message.id)} className="stretched-link">
                  {message.subject}
                </AppLink>
              </p>
            </div>
            {/* Unread: a dot (shape) plus text for the screen reader, and bold in the list. */}
            {message.read ? null : (
              <>
                <span className="message__dot" aria-hidden="true" />
                <span className="sr-only">Unread</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
