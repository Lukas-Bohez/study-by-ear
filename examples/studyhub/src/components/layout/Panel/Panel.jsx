import './Panel.css'

// The card that all panels share: a title, optionally something on the right, and the content.
// The panel is a container itself (see Panel.css), so its content reacts to the width of
// the panel instead of the screen.
export default function Panel({ id, title, aside, children }) {
  const headingId = `${id}-title`
  return (
    <section id={id} className="panel" aria-labelledby={headingId}>
      <header className="panel__header">
        <h2 id={headingId} className="panel__title">
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  )
}
