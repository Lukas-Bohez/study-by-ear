import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  agenda as todayLessons,
  courseDetails,
  courses,
  deadlineDetails,
  deadlines as initialDeadlines,
  exams,
  goals as initialGoals,
  messages as initialMessages,
  navItems,
  recipients,
  scoreTarget as defaultScoreTarget,
  student as initialStudent,
  TODAY_DAY,
  weekEvents as initialEvents,
} from './data.js'
import { formatDue, initialsOf, isPast, matchesAll } from './format.js'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import {
  inNativeViewUpdate,
  paths,
  SCREENS,
  updateView,
  usePageRoute,
  useViewNavigate,
} from './router.js'
import Sidebar from './components/layout/Sidebar/Sidebar.jsx'
import Topbar from './components/layout/Topbar/Topbar.jsx'
import Toast from './components/feedback/Toast/Toast.jsx'
import OverviewPage from './pages/main-dashboard/Overview/OverviewPage.jsx'
import CoursesPage from './pages/sub-dashboards/Courses/CoursesPage.jsx'
import CourseDetailPage from './pages/details/CourseDetail/CourseDetailPage.jsx'
import CalendarPage from './pages/sub-dashboards/Calendar/CalendarPage.jsx'
import NewEventPage from './pages/forms/NewEvent/NewEventPage.jsx'
import AssignmentsPage from './pages/sub-dashboards/Assignments/AssignmentsPage.jsx'
import AssignmentDetailPage from './pages/details/AssignmentDetail/AssignmentDetailPage.jsx'
import NewAssignmentPage from './pages/forms/NewAssignment/NewAssignmentPage.jsx'
import ResultsPage from './pages/sub-dashboards/Results/ResultsPage.jsx'
import MessagesPage from './pages/sub-dashboards/Messages/MessagesPage.jsx'
import NewMessagePage from './pages/forms/NewMessage/NewMessagePage.jsx'
import PlanningPage from './pages/sub-dashboards/Planning/PlanningPage.jsx'
import ExamsPage from './pages/sub-dashboards/Exams/ExamsPage.jsx'
import NotificationsPage from './pages/sub-dashboards/Notifications/NotificationsPage.jsx'
import ProfilePage from './pages/account/Profile/ProfilePage.jsx'
import SearchPage from './pages/support/Search/SearchPage.jsx'
import HelpPage from './pages/support/Help/HelpPage.jsx'
import SettingsPage from './pages/account/Settings/SettingsPage.jsx'
import LoggedOutPage from './pages/account/LoggedOut/LoggedOutPage.jsx'
import NotFoundPage from './pages/support/NotFound/NotFoundPage.jsx'

// Filter for the lists on the page itself (courses, assignments, calendar): every word has to occur.
const matches = (query, ...fields) => matchesAll(query, ...fields)

const defaultPrefs = {
  compact: false,
  reduceMotion: false,
  slowMotion: false,
  notifyDeadlines: true,
  notifyMessages: true,
  characterShortcuts: true,
}

// Adds the description, steps and notes to a deadline from data.js.
const withDetails = (deadline) => {
  const detail = deadlineDetails[deadline.id]
  const done = deadline.status === 'done'
  return {
    ...deadline,
    description: detail.description,
    effort: detail.effort,
    notes: '',
    steps: detail.steps.map((text, index) => ({ id: `${deadline.id}-s${index}`, text, done })),
  }
}

const todayText = 'Friday 30 October'
const scoreTargetKey = 'studyhub.scoreTarget'
const motionPrefsKey = 'studyhub.motion'
const prefersDark = '(prefers-color-scheme: dark)'

function readMotionPrefs() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(motionPrefsKey))
    return {
      ...defaultPrefs,
      reduceMotion: saved?.reduceMotion === true,
      slowMotion: saved?.slowMotion === true,
    }
  } catch {
    return defaultPrefs
  }
}

function readScoreTarget() {
  try {
    const saved = window.localStorage.getItem(scoreTargetKey)
    const value = Number(saved)
    if (saved !== null && Number.isInteger(value) && value >= 0 && value <= 100) return value
  } catch {
    // The setting still works during this visit when storage is blocked.
  }
  return defaultScoreTarget
}

export default function App() {
  const route = usePageRoute()
  const { pathname, search } = useLocation()
  const navigate = useViewNavigate()
  const [query, setQuery] = useState(route.query.q ?? '')
  const [scoreTarget, setScoreTarget] = useState(readScoreTarget)
  // null = follow the device; 'light' or 'dark' = the user's own choice
  const [theme, setTheme] = useState(null)
  const [themeBop, setThemeBop] = useState(0)
  const requestedTheme = useRef(theme)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(prefersDark).matches)
  const [prefs, setPrefs] = useState(readMotionPrefs)
  const [profile, setProfile] = useState({
    name: initialStudent.name,
    email: initialStudent.email,
    phone: '',
    track: initialStudent.track,
  })
  const [tasks, setTasks] = useState(() => initialDeadlines.map(withDetails))
  const [goals, setGoals] = useState(initialGoals)
  const [messages, setMessages] = useState(initialMessages)
  const [events, setEvents] = useState(initialEvents)
  const [readNotifications, setReadNotifications] = useState([])
  const [prepDone, setPrepDone] = useState({})
  const [loggedIn, setLoggedIn] = useState(true)
  const [toast, setToast] = useState('')
  const { reduceMotion, slowMotion } = prefs
  const routeKey = `${pathname}${search}|${loggedIn}`

  useEffect(() => {
    try {
      window.localStorage.setItem(scoreTargetKey, String(scoreTarget))
    } catch {
      // The current value stays available through React.
    }
  }, [scoreTarget])

  useEffect(() => {
    try {
      window.localStorage.setItem(motionPrefsKey, JSON.stringify({ reduceMotion, slowMotion }))
    } catch {
      // The current value stays available through React.
    }
  }, [reduceMotion, slowMotion])

  useEffect(() => {
    const media = window.matchMedia(prefersDark)
    const onChange = (event) => setSystemDark(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // Preferences become data attributes on <html>; tokens.css and global.css do the rest.
  useLayoutEffect(() => {
    const root = document.documentElement
    if (theme) root.dataset.theme = theme
    else delete root.dataset.theme
    root.dataset.density = prefs.compact ? 'compact' : 'comfortable'
    const motion = prefs.slowMotion ? 'slow' : 'full'
    root.dataset.motion = prefs.reduceMotion ? 'reduced' : motion
  }, [theme, prefs])

  const isDark = theme ? theme === 'dark' : systemDark
  const changeTheme = (next, control, bop = false) => {
    if (requestedTheme.current === next) return
    requestedTheme.current = next
    const root = document.documentElement
    const { left, top, width, height } = control.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.toggleAttribute('data-theme-bop', bop)
    root.style.setProperty('--theme-origin', `${x}px ${y}px`)
    root.style.setProperty('--theme-radius', `${Math.ceil(radius)}px`)
    updateView(() => {
      if (requestedTheme.current !== next) return
      setTheme(next)
      if (bop) setThemeBop((value) => value + 1)
    }, 'theme')
  }
  const toggleTheme = (event) => {
    const current = requestedTheme.current
    const dark = current === null ? systemDark : current === 'dark'
    changeTheme(dark ? 'light' : 'dark', event.currentTarget, true)
  }
  const student = useMemo(
    () => ({
      ...initialStudent,
      name: profile.name,
      firstName: profile.name.split(' ')[0],
      initials: initialsOf(profile.name),
      email: profile.email,
      track: profile.track,
    }),
    [profile],
  )

  // ---------- derived data ----------
  const inbox = messages.filter((message) => !message.sent)
  const unread = inbox.filter((message) => !message.read).length
  const openTasks = tasks.filter((task) => task.status !== 'done')
  const lateCount = tasks.filter((task) => task.status === 'late').length
  const doneGoals = goals.filter((goal) => goal.done).length

  // What the bell reports: derived from the other data, so it never differs from the pages themselves.
  const notifications = useMemo(() => {
    const list = []
    const deadlineTasks = prefs.notifyDeadlines
      ? tasks.filter((task) => task.reminder !== false)
      : []
    const receivedMessages = prefs.notifyMessages ? messages : []
    deadlineTasks
      .filter((task) => task.status === 'late')
      .forEach((task) =>
        list.push({
          id: `late-${task.id}`,
          kind: 'Late',
          text: `${task.title} was due on ${task.due}.`,
          to: paths.assignment(task.id),
        }),
      )
    deadlineTasks
      .filter((task) => task.status === 'todo')
      .slice(0, 2)
      .forEach((task) =>
        list.push({
          id: `soon-${task.id}`,
          kind: 'Deadline',
          text: `${task.title}: ${task.due}.`,
          to: paths.assignment(task.id),
        }),
      )
    receivedMessages
      .filter((message) => !message.sent && !message.read)
      .forEach((message) =>
        list.push({
          id: `msg-${message.id}`,
          kind: 'Message',
          text: `${message.sender}: ${message.subject}`,
          to: paths.message(message.id),
        }),
      )
    list.push({
      id: 'exam-schedule',
      kind: 'Exam',
      text: 'Your first exam is Back-End Development on 12 January.',
      to: '/exams',
    })
    return list.map((item) => ({ ...item, read: readNotifications.includes(item.id) }))
  }, [tasks, messages, readNotifications, prefs.notifyDeadlines, prefs.notifyMessages])
  const unreadNotifications = notifications.filter((item) => !item.read).length

  // "Today": the fixed lessons plus the events you added for today.
  const todayItems = useMemo(() => {
    const added = events
      .filter((event) => event.day === TODAY_DAY && event.added)
      .map((event) => ({
        id: event.id,
        start: event.start,
        end: event.end,
        title: event.title,
        place: event.place,
        type: event.type,
      }))
    return [...todayLessons, ...added].sort((a, b) => a.start.localeCompare(b.start))
  }, [events])

  // ---------- actions ----------
  const notify = useCallback((text) => setToast(text), [])
  const clearToast = useCallback(() => setToast(''), [])

  const toggleGoal = (id) =>
    setGoals((current) =>
      current.map((goal) => (goal.id === id ? { ...goal, done: !goal.done } : goal)),
    )
  const addGoal = (label) => {
    setGoals((current) => [...current, { id: `g${Date.now()}`, label, done: false }])
    notify('Goal added')
  }
  const removeGoal = (id) => {
    setGoals((current) => current.filter((goal) => goal.id !== id))
    notify('Goal removed')
  }

  // Stable function: MessagesPage uses it in an effect that may only run for a new ?open=.
  const markRead = useCallback(
    (id) =>
      setMessages((current) =>
        current.some((message) => message.id === id && !message.read)
          ? current.map((message) => (message.id === id ? { ...message, read: true } : message))
          : current,
      ),
    [],
  )
  const markUnread = (id) => {
    setMessages((current) =>
      current.map((message) => (message.id === id ? { ...message, read: false } : message)),
    )
    notify('Marked as unread')
  }
  const sendMessage = ({ toId, subject, body, copy, attachment }) => {
    const to = recipients.find((recipient) => recipient.id === toId)
    const id = `m${Date.now()}`
    const sent = {
      id,
      initials: initialsOf(to.name),
      sender: to.name,
      role: to.role,
      time: 'now',
      when: 'Today',
      read: true,
      sent: true,
      subject,
      body: body.split(/\n+/).filter(Boolean),
      attachment,
    }
    const inboxCopy = {
      ...sent,
      id: `${id}-copy`,
      initials: student.initials,
      sender: student.name,
      role: 'Copy to yourself',
      sent: false,
    }
    setMessages((current) => (copy ? [sent, inboxCopy, ...current] : [sent, ...current]))
    notify(copy ? 'Saved in Sent and in your inbox' : 'Saved in Sent')
    navigate(`/messages?open=${id}&folder=sent`)
  }

  const setTaskStatus = (id, status) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
              steps:
                status === 'done'
                  ? task.steps.map((step) => ({ ...step, done: true }))
                  : task.steps,
            }
          : task,
      ),
    )
    notify(status === 'done' ? 'Assignment handed in' : 'Assignment reopened')
  }
  const toggleStep = (taskId, stepId) =>
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              steps: task.steps.map((step) =>
                step.id === stepId ? { ...step, done: !step.done } : step,
              ),
            }
          : task,
      ),
    )
  const setTaskNotes = (id, notes) =>
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, notes } : task)))
  const addTask = ({ title, courseId, date, time, description, priority, started, reminder }) => {
    const course = courses.find((item) => item.id === courseId)
    const id = `d${Date.now()}`
    const status = isPast(date, time) ? 'late' : 'todo'
    setTasks((current) => [
      ...current,
      {
        id,
        title,
        courseId,
        course: course.name,
        due: formatDue(date, time),
        status,
        description: description || 'No description.',
        effort: 2,
        priority,
        reminder,
        notes: '',
        steps: [{ id: `${id}-s0`, text: 'Make a start', done: started }],
      },
    ])
    notify('Assignment added')
    navigate(paths.assignment(id))
  }
  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id))
    notify('Assignment deleted')
    navigate('/assignments')
  }

  const addEvent = ({ title, type, day, start, end, place }) => {
    setEvents((current) => [
      ...current,
      {
        id: `w${Date.now()}`,
        day,
        start,
        end,
        title,
        place: place || 'to be decided',
        type,
        added: true,
      },
    ])
    notify('Event added to your calendar')
    navigate('/calendar')
  }

  const saveProfile = (next) => {
    setProfile(next)
    notify('Profile saved')
  }
  const setPref = (key, value) => setPrefs((current) => ({ ...current, [key]: value }))
  const togglePrep = (examId, index) =>
    setPrepDone((current) => ({
      ...current,
      [`${examId}-${index}`]: !current[`${examId}-${index}`],
    }))
  const readNotification = (id) =>
    setReadNotifications((current) => (current.includes(id) ? current : [...current, id]))
  const readAllNotifications = () => {
    setReadNotifications(notifications.map((item) => item.id))
    notify('All notifications read')
  }

  const logout = () => navigate('/signed-out', { update: () => setLoggedIn(false) })
  const login = () =>
    navigate('/', {
      update: () => {
        setLoggedIn(true)
        notify(`Welcome back, ${student.firstName}`)
      },
    })

  // ---------- title and subtitle per screen ----------
  const course = courses.find((item) => item.id === route.params.id)
  const task = tasks.find((item) => item.id === route.params.id)
  const lateText = lateCount ? `, ${lateCount} late` : ''
  const META = {
    overview: {
      title: `Good morning, ${student.firstName}`,
      subtitle: `${todayText} · ${openTasks.length} open deadlines${lateText}`,
    },
    courses: {
      title: 'Courses',
      subtitle: `${courses.filter((c) => c.tab === 'current').length} current courses · ${courses.filter((c) => c.tab === 'upcoming').length} upcoming · ${courses.filter((c) => c.tab === 'archived').length} finished`,
    },
    course: {
      title: course?.name ?? 'Course not found',
      subtitle: course
        ? `${course.teacher} · ${course.moment} · ${course.ects} ECTS`
        : 'This course does not exist',
    },
    calendar: { title: 'Calendar', subtitle: 'Week 44 · 26 October to 30 October' },
    'calendar-new': {
      title: 'New event',
      subtitle: 'Add a lecture, lab, exam or study session',
    },
    assignments: {
      title: 'Assignments',
      subtitle: `${openTasks.length} open deadlines${lateText} · ${tasks.length - openTasks.length} handed in`,
    },
    assignment: {
      title: task?.title ?? 'Assignment not found',
      subtitle: task ? `${task.course} · ${task.due}` : 'This assignment does not exist (any more)',
    },
    'assignment-new': { title: 'New assignment', subtitle: 'Write down a task with a deadline' },
    results: { title: 'Results', subtitle: `Semester 1 · goal ${scoreTarget}%` },
    messages: {
      title: 'Messages',
      subtitle: `${unread} unread · ${inbox.length} messages received`,
    },
    'message-new': {
      title: 'New message',
      subtitle: 'Send a message to a teacher or the student office',
    },
    planning: {
      title: 'Study plan',
      subtitle: `Week 44 · ${doneGoals} of ${goals.length} weekly goals done`,
    },
    exams: { title: 'Exams', subtitle: `${exams.length} exams in January` },
    notifications: {
      title: 'Notifications',
      subtitle: `${unreadNotifications} unread · ${notifications.length} in total`,
    },
    profile: { title: 'Profile', subtitle: `${student.number} · ${student.track}` },
    search: {
      title: 'Search',
      subtitle: route.query.q
        ? `Results for “${route.query.q}”`
        : 'Type what you are looking for in the search bar',
    },
    help: { title: 'Help', subtitle: 'Shortcuts, colours and explanations' },
    settings: { title: 'Settings', subtitle: 'Display and notifications' },
    'signed-out': { title: 'You are signed out', subtitle: 'Sign in again to continue' },
    'not-found': { title: 'Page not found', subtitle: 'This page does not exist' },
  }
  const meta = META[route.id]

  // Page title and focus: a screen reader hears a new title on every page,
  // and the keyboard starts at the top of the new page.
  const previousRoute = useRef(routeKey)
  useLayoutEffect(() => {
    document.title = `${route.id === 'overview' ? 'Overview' : meta.title} · StudyHub`
    if (previousRoute.current === routeKey) return
    previousRoute.current = routeKey
    document.getElementById('page-title')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)

    const main = document.getElementById('main')
    main?.removeAttribute('data-route-enter')
    if (main && !inNativeViewUpdate()) {
      // Restart the same CSS entrance for the back button and in browsers without the API.
      main.getBoundingClientRect()
      main.setAttribute('data-route-enter', '')
    }
  }, [route.id, routeKey, meta.title])

  // Shortcuts: "/" goes to the search bar and "?" to the help page. They do nothing while you type in a field.
  useEffect(() => {
    if (!prefs.characterShortcuts || !loggedIn || route.id === 'signed-out') return
    const onKey = (event) => {
      const target = event.target
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      if (
        typing ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return
      if (document.querySelector('dialog[open]')) return
      if (event.key === '/') {
        event.preventDefault()
        document.getElementById('search')?.focus()
      } else if (event.key === '?') {
        event.preventDefault()
        navigate('/help')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, prefs.characterShortcuts, loggedIn, route.id])

  const shared = { query, matches }

  // The screen for each route. The paths are in router.js (SCREENS); <Routes> below
  // finds the screen that matches the URL.
  const pages = {
    overview: (
      <OverviewPage
        {...shared}
        agenda={todayItems}
        tasks={tasks}
        goals={goals}
        onToggleGoal={toggleGoal}
        messages={inbox}
        unread={unread}
        openCount={openTasks.length}
        lateCount={lateCount}
        scoreTarget={scoreTarget}
        onScoreTargetChange={setScoreTarget}
      />
    ),
    courses: <CoursesPage {...shared} />,
    course: (
      <CourseDetailPage
        course={course}
        detail={courseDetails[route.params.id]}
        tasks={tasks}
        messages={inbox}
        events={events}
      />
    ),
    calendar: <CalendarPage events={events} />,
    'calendar-new': <NewEventPage onAdd={addEvent} today={todayItems} />,
    assignments: <AssignmentsPage {...shared} tasks={tasks} />,
    assignment: (
      <AssignmentDetailPage
        task={task}
        onStatus={setTaskStatus}
        onStep={toggleStep}
        onNotes={setTaskNotes}
        onDelete={deleteTask}
      />
    ),
    'assignment-new': <NewAssignmentPage onAdd={addTask} tasks={tasks} />,
    results: <ResultsPage scoreTarget={scoreTarget} onScoreTargetChange={setScoreTarget} />,
    messages: (
      <MessagesPage
        key={`${route.query.folder}-${route.query.open}-${route.query.filter}`}
        messages={messages}
        onRead={markRead}
        onUnread={markUnread}
        openId={route.query.open}
        folder={route.query.folder}
        initialFilter={route.query.filter}
      />
    ),
    'message-new': (
      <NewMessagePage
        messages={messages}
        replyTo={route.query.reply}
        forward={route.query.forward}
        onSend={sendMessage}
      />
    ),
    planning: (
      <PlanningPage
        goals={goals}
        onToggleGoal={toggleGoal}
        onAddGoal={addGoal}
        onRemoveGoal={removeGoal}
      />
    ),
    exams: <ExamsPage exams={exams} done={prepDone} onToggle={togglePrep} />,
    notifications: (
      <NotificationsPage
        items={notifications}
        onRead={readNotification}
        onReadAll={readAllNotifications}
      />
    ),
    profile: (
      <ProfilePage profile={profile} student={student} onSave={saveProfile} onLogout={logout} />
    ),
    search: <SearchPage query={route.query.q ?? ''} tasks={tasks} messages={inbox} />,
    help: <HelpPage />,
    settings: (
      <SettingsPage
        theme={theme}
        onTheme={changeTheme}
        prefs={prefs}
        onPref={setPref}
        onLogout={logout}
      />
    ),
  }

  // Signed out: only the sign-in screen, without the sidebar.
  if (!loggedIn || route.id === 'signed-out') {
    return (
      <>
        <LoggedOutPage onLogin={login} firstName={student.firstName} />
        <Toast message={toast} onDone={clearToast} />
      </>
    )
  }

  return (
    <div className="app">
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to the content
      </a>

      <Sidebar items={navItems} active={route.nav} student={student} unread={unread} />

      <main id="main" className="main" tabIndex={-1}>
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          search={{
            query,
            onQuery: setQuery,
            onSearch: () => navigate(paths.search(query.trim())),
            tasks,
            messages: inbox,
          }}
          isDark={isDark}
          themeBop={themeBop}
          onToggleTheme={toggleTheme}
          unread={unreadNotifications}
        />

        <Routes>
          {SCREENS.map((screen) => (
            <Route
              key={screen.id}
              index={screen.path === '/'}
              path={screen.path === '/' ? undefined : screen.path}
              element={pages[screen.id]}
            />
          ))}
          <Route path="/overview" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}
