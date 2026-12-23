import { useEffect, useReducer } from 'react'
import { pomodoro } from '../../../data.js'
import Panel from '../../layout/Panel/Panel.jsx'
import Ring from '../../charts/Ring/Ring.jsx'
import './PomodoroCard.css'

const format = (seconds) => {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0')
  const s = String(seconds % 60).padStart(2, '0')
  return `${m}:${s}`
}

const initial = { phase: 'focus', left: pomodoro.focus, session: 1, running: false }

// All rules of the timer are in one place, in a pure function:
// 25 minutes of focus, 5 minutes of break, four sessions. After the last focus the series is done.
function reducer(state, action) {
  switch (action.type) {
    case 'toggle':
      return { ...state, running: !state.running }
    case 'reset':
      return initial
    case 'tick': {
      const left = state.left - 1
      if (left > 0) return { ...state, left }
      if (state.phase === 'focus') {
        if (state.session >= pomodoro.sessions) return initial
        return { ...state, phase: 'break', left: pomodoro.pause }
      }
      return { ...state, phase: 'focus', session: state.session + 1, left: pomodoro.focus }
    }
    default:
      return state
  }
}

// A real timer. An effect with setInterval ticks every second while it runs and is
// cleaned up when the timer stops or the page goes away (otherwise ticking timers stay behind).
export default function PomodoroCard() {
  const [state, dispatch] = useReducer(reducer, initial)
  const { phase, left, session, running } = state

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => dispatch({ type: 'tick' }), 1000)
    return () => clearInterval(id)
  }, [running])

  const total = phase === 'focus' ? pomodoro.focus : pomodoro.pause
  const untouched = left === total && phase === 'focus' && session === 1
  const next =
    phase === 'break'
      ? `Next: session ${session + 1} of ${pomodoro.sessions}`
      : session >= pomodoro.sessions
        ? 'This is the last session of the series'
        : `Next: a ${pomodoro.pause / 60} minute break`

  return (
    <Panel id="pomodoro" title="Pomodoro timer">
      <div className="pomodoro">
        <Ring fraction={(total - left) / total} size={200} stroke={6} tone={3}>
          <span className="pomodoro__time" role="timer" aria-label={`${format(left)} left`}>
            {format(left)}
          </span>
          <span className="pomodoro__phase" aria-live="polite">
            {phase === 'focus' ? 'Focus' : 'Break'} · session {session} of {pomodoro.sessions}
          </span>
        </Ring>

        {/* The series at a glance: finished, running or to do. Colour is not the only signal: every block also has a text for screen readers. */}
        <ol className="pomodoro__steps" aria-label="Progress of the series">
          {Array.from({ length: pomodoro.sessions }, (_, index) => {
            const number = index + 1
            const status =
              number < session || (number === session && phase === 'break')
                ? 'finished'
                : number === session
                  ? 'running'
                  : 'waiting'
            const text = { finished: 'finished', running: 'running', waiting: 'to do' }[status]
            return (
              <li key={number} className="pomodoro__step" data-status={status}>
                <span className="sr-only">
                  Session {number}: {text}
                </span>
              </li>
            )
          })}
        </ol>

        <p className="pomodoro__next">{next}</p>

        <div className="pomodoro__actions">
          <button
            type="button"
            className="button button--primary"
            aria-pressed={running}
            onClick={() => dispatch({ type: 'toggle' })}
          >
            {running ? 'Pause' : untouched ? 'Start' : 'Resume'}
          </button>
          <button type="button" className="button" onClick={() => dispatch({ type: 'reset' })}>
            Start over
          </button>
        </div>

        <p className="pomodoro__help">
          25 minutes of focus, then a 5 minute break. After four sessions the series is done.
        </p>
      </div>
    </Panel>
  )
}
