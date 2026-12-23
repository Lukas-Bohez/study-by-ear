import { useEffect } from 'react'
import { useViewState } from '../../../router.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import './MessagesPage.css'
import '../../../styles/screens.css'

const FOLDERS = [
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
]

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
]

// List on the left, message on the right. Opening a message marks it as read (the counter in the
// sidebar and on Overview follows, because the messages live in App.jsx). The folder and the
// open message come from the URL (?open=m1&folder=sent), so every message has its own link.
export default function MessagesPage({
  messages,
  onRead,
  onUnread,
  openId,
  folder: initialFolder,
  initialFilter,
}) {
  const [folder, setFolder] = useViewState(initialFolder === 'sent' ? 'sent' : 'received')
  const [filter, setFilter] = useViewState(initialFilter === 'unread' ? 'unread' : 'all')
  const [selectedId, setSelectedId] = useViewState(openId)

  const inFolder = messages.filter((message) => Boolean(message.sent) === (folder === 'sent'))
  const visible = inFolder.filter(
    (message) => folder === 'sent' || filter === 'all' || !message.read,
  )
  const selected = inFolder.find((message) => message.id === selectedId) ?? visible[0]

  // A message opened through the URL counts as read at once.
  useEffect(() => {
    if (openId) onRead(openId)
  }, [openId, onRead])

  const open = (message) => setSelectedId(message.id, () => onRead(message.id))

  return (
    <div className="inbox">
      <section className="inbox__list panel-shell" aria-labelledby="inbox-title">
        <h2 id="inbox-title" className="sr-only">
          Messages
        </h2>
        <div className="inbox__toolbar">
          <div className="tabs" role="group" aria-label="Folder">
            {FOLDERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tab"
                aria-pressed={item.id === folder}
                onClick={() => setFolder(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <AppLink to="/messages/new" className="button button--primary">
            <Icon name="plus" size={20} />
            New message
          </AppLink>
        </div>

        {folder === 'received' ? (
          <div className="tabs" role="group" aria-label="Filter messages">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tab"
                aria-pressed={item.id === filter}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}

        <ul className="inbox__items" data-view-panel>
          {visible.map((message) => (
            <li key={message.id}>
              <button
                type="button"
                className="inbox-item"
                data-read={message.read}
                aria-current={selected && message.id === selected.id ? 'true' : undefined}
                onClick={() => open(message)}
              >
                <span className="message__avatar" aria-hidden="true">
                  {message.initials}
                </span>
                <span className="inbox-item__content">
                  <span className="message__head">
                    <span className="message__sender">
                      {message.sent ? `To ${message.sender}` : message.sender}
                    </span>
                    <span className="message__time">{message.time}</span>
                  </span>
                  <span className="message__subject">{message.subject}</span>
                </span>
                {message.read ? null : (
                  <>
                    <span className="message__dot" aria-hidden="true" />
                    <span className="sr-only">Unread</span>
                  </>
                )}
              </button>
            </li>
          ))}
          {visible.length === 0 ? (
            <li className="panel__empty">
              {folder === 'sent' ? 'You have not sent anything yet.' : 'No unread messages.'}
            </li>
          ) : null}
        </ul>
      </section>

      {selected ? (
        <article
          className="inbox__detail panel-shell"
          data-view-panel
          style={{ '--view-panel': 'content-detail' }}
          aria-labelledby="message-subject"
        >
          <h2 id="message-subject" className="inbox__subject">
            {selected.subject}
          </h2>
          <div className="inbox__from">
            <span className="message__avatar" aria-hidden="true">
              {selected.initials}
            </span>
            <p>
              <span className="inbox__name">
                {selected.sent ? 'To ' : ''}
                {selected.sender} · {selected.role}
              </span>
              <span className="inbox__when">
                {selected.when}
                {selected.sent ? '' : ' · to you'}
              </span>
            </p>
          </div>
          <div className="inbox__body">
            {selected.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {selected.attachment ? (
            <p className="inbox__attachment">
              <span className="inbox__file">{selected.attachment.name}</span>
              <span className="inbox__size">{selected.attachment.size}</span>
            </p>
          ) : null}
          <div className="inbox__actions">
            {selected.sent ? null : (
              <AppLink to={`/messages/new?reply=${selected.id}`} className="button button--primary">
                Reply
              </AppLink>
            )}
            <AppLink to={`/messages/new?forward=${selected.id}`} className="button">
              Forward
            </AppLink>
            {selected.sent ? null : (
              <button type="button" className="button" onClick={() => onUnread(selected.id)}>
                Mark as unread
              </button>
            )}
          </div>
        </article>
      ) : (
        <p className="panel__empty" data-view-panel style={{ '--view-panel': 'content-detail' }}>
          Choose a message on the left to read it.
        </p>
      )}
    </div>
  )
}
