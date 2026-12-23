import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx'
import { getSearchResults } from '../../../search.js'
import '../../../styles/screens.css'

// Search everything at once: courses, assignments, messages and exams. Every result links to its screen.
export default function SearchPage({ query, tasks, messages }) {
  const q = query.trim()
  if (!q) {
    return (
      <div className="screen">
        <p className="panel__empty">
          Type what you are looking for in the search bar at the top and press Enter. The “/” key
          takes you to the search bar.
        </p>
      </div>
    )
  }

  const { groups, total } = getSearchResults(q, tasks, messages)

  return (
    <div className="screen">
      <p className="panel__meta" aria-live="polite">
        {total} {total === 1 ? 'result' : 'results'} for “{q}”
      </p>
      {total === 0 ? (
        <p className="panel__empty">Nothing found. Try another word, or fewer words.</p>
      ) : (
        groups
          .filter((group) => group.items.length)
          .map((group) => (
            <Panel
              key={group.id}
              id={`search-${group.id}`}
              title={`${group.title} · ${group.items.length}`}
            >
              <ul className="notice-list">
                {group.items.map((item) => (
                  <li key={item.id} className="entry">
                    <h3 className="entry__title">
                      <AppLink to={item.to} className="stretched-link">
                        {item.title}
                      </AppLink>
                    </h3>
                    <span className="entry__text">{item.text}</span>
                    {item.status ? <StatusChip status={item.status} /> : null}
                  </li>
                ))}
              </ul>
            </Panel>
          ))
      )}
    </div>
  )
}
