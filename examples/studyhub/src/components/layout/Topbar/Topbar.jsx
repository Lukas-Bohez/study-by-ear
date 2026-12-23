import AppLink from '../../navigation/AppLink/AppLink.jsx'
import Icon from '../../ui/Icon/Icon.jsx'
import QuickSearch from '../../navigation/QuickSearch/QuickSearch.jsx'
import './Topbar.css'

export default function Topbar({
  title,
  subtitle,
  search,
  isDark,
  themeBop,
  onToggleTheme,
  unread,
}) {
  const sentence = subtitle.charAt(0).toUpperCase() + subtitle.slice(1)
  return (
    <header className="topbar">
      <div className="topbar__greeting">
        {/* tabIndex -1: the title gets the focus after a page change (see App.jsx) */}
        <h1 id="page-title" className="topbar__title" tabIndex={-1}>
          {title}
        </h1>
        <p className="topbar__subtitle">{sentence}</p>
      </div>

      <div className="topbar__actions">
        <QuickSearch {...search} />

        <button
          type="button"
          className="icon-button theme-toggle"
          aria-pressed={isDark}
          onClick={onToggleTheme}
        >
          <span key={themeBop} className="theme-toggle__glyph" data-bop={themeBop > 0 || undefined}>
            <Icon name={isDark ? 'sun' : 'moon'} />
          </span>
          <span className="sr-only">Dark theme</span>
        </button>

        <AppLink to="/notifications" className="icon-button icon-button--bell">
          <Icon name="bell" />
          {unread > 0 ? (
            <span className="icon-button__badge" aria-hidden="true">
              {unread}
            </span>
          ) : null}
          <span className="sr-only">Notifications, {unread} unread</span>
        </AppLink>
      </div>
    </header>
  )
}
