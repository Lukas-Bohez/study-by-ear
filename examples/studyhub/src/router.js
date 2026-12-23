import { useCallback, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { matchPath, resolvePath, useLocation, useNavigate, useSearchParams } from 'react-router'

// React Router does the routing (<BrowserRouter> in main.jsx, <Routes> in App.jsx).
// This table is the only place that lists the screens: App.jsx turns it into <Route>s
// and usePageRoute() uses the same table to know which screen is open.
//
// id: name of the screen. path: the URL pattern (":id" is a screen that belongs to one thing,
// such as one course or one assignment). nav: the active menu item (null = none).
export const SCREENS = [
  { id: 'overview', path: '/', nav: 'overview' },
  { id: 'courses', path: '/courses', nav: 'courses' },
  { id: 'course', path: '/courses/:id', nav: 'courses' },
  { id: 'calendar', path: '/calendar', nav: 'calendar' },
  { id: 'calendar-new', path: '/calendar/new', nav: 'calendar' },
  { id: 'assignments', path: '/assignments', nav: 'assignments' },
  { id: 'assignment-new', path: '/assignments/new', nav: 'assignments' },
  { id: 'assignment', path: '/assignments/:id', nav: 'assignments' },
  { id: 'results', path: '/results', nav: 'results' },
  { id: 'messages', path: '/messages', nav: 'messages' },
  { id: 'message-new', path: '/messages/new', nav: 'messages' },
  { id: 'planning', path: '/planning', nav: 'planning' },
  { id: 'exams', path: '/exams', nav: 'overview' },
  { id: 'notifications', path: '/notifications', nav: null },
  { id: 'profile', path: '/profile', nav: null },
  { id: 'search', path: '/search', nav: null },
  { id: 'help', path: '/help', nav: 'help' },
  { id: 'settings', path: '/settings', nav: 'settings' },
  { id: 'signed-out', path: '/signed-out', nav: null },
]

// All paths in one place, so a link is never typed by hand.
export const paths = {
  home: '/',
  screen: (id) => (id === 'overview' ? '/' : `/${id}`),
  course: (id) => `/courses/${id}`,
  assignment: (id) => `/assignments/${id}`,
  message: (id) => `/messages?open=${id}`,
  reply: (id) => `/messages/new?reply=${id}`,
  search: (q) => `/search?q=${encodeURIComponent(q)}`,
}

// Which screen is open? Returns its id, the active menu item, the :params and the ?query.
// "new" comes before ":id" in the table, so "/assignments/new" is not read as an assignment called "new".
export function usePageRoute() {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const query = Object.fromEntries(searchParams)
  for (const screen of SCREENS) {
    const match = matchPath({ path: screen.path, end: true }, pathname)
    if (match) return { id: screen.id, nav: screen.nav, params: match.params, query }
  }
  return { id: 'not-found', nav: null, params: {}, query }
}

function canAnimateView() {
  return Boolean(
    document.visibilityState === 'visible' &&
    document.startViewTransition &&
    document.documentElement.dataset.motion !== 'reduced' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
}

// True during the React update for the native snapshot. The back button uses the CSS entrance.
let updatingNativeView = false
export const inNativeViewUpdate = () => updatingNativeView

export function updateView(update, type = 'navigation', prepareCapture) {
  const typed = CSS.supports('selector(:active-view-transition-type(theme))')
  if (!canAnimateView() || (!typed && type !== 'navigation')) {
    update(false)
    return
  }

  const cleanCapture = prepareCapture?.()
  const commit = () => {
    updatingNativeView = true
    try {
      flushSync(() => update(true))
    } finally {
      updatingNativeView = false
      cleanCapture?.()
    }
  }
  const transition = document.startViewTransition(
    typed ? { update: commit, types: [type] } : commit,
  )
  transition.ready.catch(() => {})
  return transition
}

// Normal React Router navigation with a view transition: a snapshot of the old page,
// the new page in the DOM (flushSync), and the browser animates between them. Without the API
// (or when the user asks for less motion) the page changes at once.
export function useViewNavigate() {
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()
  return useCallback(
    (to, { prepareCapture, update } = {}) => {
      const target = resolvePath(to, pathname)
      const sameUrl =
        target.pathname === pathname && target.search === search && target.hash === hash
      if (sameUrl && !update) return
      updateView(
        () => {
          update?.()
          if (!sameUrl) navigate(to)
        },
        'navigation',
        prepareCapture,
      )
    },
    [navigate, pathname, search, hash],
  )
}

// A panel change remembers the latest choice, also when the browser delays the snapshot.
export function useViewState(initial, type = 'content') {
  const [value, setValue] = useState(initial)
  const requested = useRef(initial)
  const select = (next, update) => {
    if (Object.is(next, requested.current) && !update) return
    requested.current = next
    updateView(() => {
      if (!Object.is(next, requested.current)) return
      setValue(next)
      update?.()
    }, type)
  }
  return [value, select]
}
