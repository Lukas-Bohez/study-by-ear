import { useState } from 'react'
import { studyDays, studyGoalHours } from '../../../data.js'
import { TextField } from '../../../components/forms/Fields/Fields.jsx'
import GoalsCard from '../../../components/dashboard/GoalsCard/GoalsCard.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import PomodoroCard from '../../../components/dashboard/PomodoroCard/PomodoroCard.jsx'
import './PlanningPage.css'
import '../../../styles/screens.css'

const MAX_HOURS = 5 // highest bar = 5 hours

const hoursText = (hours) => `${hours} h`

export default function PlanningPage({ goals, onToggleGoal, onAddGoal, onRemoveGoal }) {
  const total = studyDays.reduce((sum, day) => sum + day.hours, 0)
  const [label, setLabel] = useState('')
  const [error, setError] = useState('')
  const add = (event) => {
    event.preventDefault()
    if (!label.trim()) {
      setError('First write what you want to do this week.')
      return
    }
    setError('')
    onAddGoal(label.trim())
    setLabel('')
  }

  return (
    <>
      {/* The weekly goals and the timer stand side by side and have the same height. */}
      <div className="planning-row">
        <GoalsCard
          goals={goals}
          onToggle={onToggleGoal}
          onRemove={onRemoveGoal}
          footer={
            <form className="add-row" noValidate onSubmit={add}>
              <TextField
                label="Add a goal"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                error={error}
                autoComplete="off"
              />
              <button type="submit" className="button button--primary">
                Add
              </button>
            </form>
          }
        />
        <PomodoroCard />
      </div>

      <Panel
        id="study-time"
        title="Study time this week"
        aside={
          <span className="panel__meta">
            {hoursText(total)} of {studyGoalHours} hours goal
          </span>
        }
      >
        <ul className="studybars" aria-label="Study time per day">
          {studyDays.map((day) => (
            <li
              key={day.id}
              className="studybar"
              data-today={day.today ? 'true' : undefined}
              aria-current={day.today ? 'date' : undefined}
            >
              <span className="studybar__value">{hoursText(day.hours)}</span>
              <svg
                className="studybar__track"
                viewBox="0 0 56 140"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  className="studybar__fill"
                  width="56"
                  height="140"
                  style={{ '--v': day.hours / MAX_HOURS }}
                />
              </svg>
              <span className="studybar__label">
                {day.id}
                {day.today ? (
                  <span className="studybar__today" aria-hidden="true">
                    {' '}
                    · today
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}
