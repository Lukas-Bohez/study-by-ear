import { useEffect, useRef } from 'react'
import { paths } from '../../../router.js'
import AppLink from '../../navigation/AppLink/AppLink.jsx'
import Icon from '../../ui/Icon/Icon.jsx'
import './Sidebar.css'

function NavLink({ item, active, unread }) {
  return (
    <li className="sidebar__item" data-mobile-hidden={item.mobileHidden}>
      <AppLink
        className="nav-link"
        to={paths.screen(item.id)}
        aria-current={item.id === active ? 'page' : undefined}
      >
        <Icon name={item.icon} />
        <span className="nav-link__text">
          <span className="nav-link__full">{item.label}</span>
          {/* On a phone a shorter word fits the tab bar. display:none also hides the other label from screen readers. */}
          {item.shortLabel ? <span className="nav-link__short">{item.shortLabel}</span> : null}
        </span>
        {item.id === 'messages' && unread > 0 ? (
          <span className="nav-link__badge">
            {unread}
            <span className="sr-only"> unread</span>
          </span>
        ) : null}
      </AppLink>
    </li>
  )
}

// On a desktop this is the sidebar, on a phone the same <nav> is a tab bar at the bottom (CSS).
// The items are real links to pages (/courses). The active state is in aria-current="page"
// and is shown with a background and heavier text.
export default function Sidebar({ items, active, student, unread }) {
  const sidebarRef = useRef(null)
  useEffect(() => {
    const sidebar = sidebarRef.current
    const root = document.documentElement
    const measure = () =>
      root.style.setProperty('--mobile-nav-height', `${sidebar.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(measure)
    observer.observe(sidebar)
    measure()
    return () => {
      observer.disconnect()
      root.style.removeProperty('--mobile-nav-height')
    }
  }, [])

  const main = items.filter((item) => !item.bottom)
  const bottom = items.filter((item) => item.bottom)

  return (
    <aside className="sidebar" ref={sidebarRef}>
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          S
        </span>
        <span className="sidebar__name">StudyHub</span>
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        <p className="sidebar__label" aria-hidden="true">
          MENU
        </p>
        <ul className="sidebar__list">
          {main.map((item) => (
            <NavLink key={item.id} item={item} active={active} unread={unread} />
          ))}
        </ul>
      </nav>

      <div className="sidebar__bottom">
        <nav aria-label="Settings">
          <ul className="sidebar__list">
            {bottom.map((item) => (
              <NavLink key={item.id} item={item} active={active} unread={unread} />
            ))}
          </ul>
        </nav>
        {/* The profile card is a link to the profile. */}
        <AppLink to="/profile" className="sidebar__profile">
          <span className="sr-only">Profile of </span>
          <span className="sidebar__avatar" aria-hidden="true">
            {student.initials}
          </span>
          <span className="sidebar__who">
            <span className="sidebar__who-name">{student.name}</span>
            <span className="sidebar__who-track">{student.track}</span>
          </span>
        </AppLink>
      </div>
    </aside>
  )
}
