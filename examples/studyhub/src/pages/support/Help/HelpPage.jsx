import { eventTypeAccent, deadlineStatusLabel } from '../../../data.js'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx'
import '../../../styles/screens.css'

const SHORTCUTS = [
  { keys: ['/'], text: 'Go to the search bar' },
  { keys: ['?'], text: 'Open this help page' },
  { keys: ['Tab'], text: 'Go to the next control' },
  { keys: ['Shift', 'Tab'], text: 'Go to the previous control' },
  { keys: ['Enter'], text: 'Open a link or button, or start a search' },
  { keys: ['Space'], text: 'Change a checkbox or switch, press a button' },
  { keys: ['Esc'], text: 'Close a window' },
]

// Help: shortcuts, what the colours and labels mean, and how StudyHub treats your data.
export default function HelpPage() {
  return (
    <div className="screen">
      <div className="detail">
        <div className="detail__main">
          <Panel id="shortcuts" title="Shortcuts">
            <ul className="keys">
              {SHORTCUTS.map((item) => (
                <li key={item.text} className="key-row">
                  <span>{item.text}</span>
                  <span>
                    {item.keys.map((key, index) => (
                      <span key={key}>
                        {index > 0 ? ' + ' : ''}
                        <kbd>{key}</kbd>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="prose">You can turn off single-key shortcuts in Settings.</p>
          </Panel>

          <Panel id="status-labels" title="What do the labels mean?">
            <p className="prose">
              Every status has an icon and a word, so you also recognise it without seeing colour.
            </p>
            <ul className="legend-row" aria-label="Statuses of assignments">
              {Object.keys(deadlineStatusLabel).map((status) => (
                <li key={status}>
                  <StatusChip status={status} />
                </li>
              ))}
            </ul>
            <ul className="legend-row" aria-label="Kinds of events">
              {Object.entries(eventTypeAccent).map(([type, accent]) => (
                <li key={type}>
                  <span className="chip" data-accent={accent}>
                    {type}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="detail__side">
          <Panel id="about-studyhub" title="About StudyHub">
            <p className="prose">
              StudyHub is a demo with invented data. What you add stays as long as the page is open.
              Your score goal is remembered on this device. StudyHub sends no data anywhere.
            </p>
          </Panel>
          <Panel id="accessibility" title="Accessibility">
            <p className="prose">
              Everything works with the keyboard. The app follows the text size of your browser, and
              when your device asks for reduced motion, nothing moves more than needed.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
