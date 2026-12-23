import { useRef, useState } from 'react'
import { courses, deadlineStatusLabel, scores } from '../../../data.js'
import { paths, updateView } from '../../../router.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import StatTile from '../../../components/dashboard/StatTile/StatTile.jsx'
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import './AssignmentsPage.css'

const STATUS_OPTIONS = [
  { id: 'all', label: 'All statuses' },
  ...Object.entries(deadlineStatusLabel).map(([id, label]) => ({ id, label })),
]

export default function AssignmentsPage({ query, matches, tasks }) {
  const deadlines = tasks
  const [{ courseId, status, animateEntry }, setFilters] = useState({
    courseId: 'all',
    status: 'all',
    animateEntry: false,
  })
  // The dropdowns follow the input at once. The results change with the next snapshot.
  const requestedFilters = useRef({ courseId: 'all', status: 'all' })

  function selectFilter(name, value) {
    const next = { ...requestedFilters.current, [name]: value }
    requestedFilters.current = next
    updateView((nativeTransition) => {
      if (requestedFilters.current === next) {
        setFilters({ ...next, animateEntry: !nativeTransition })
      }
    }, 'deadline-filter')
  }

  const open = deadlines.filter((deadline) => deadline.status !== 'done')
  const late = deadlines.filter((deadline) => deadline.status === 'late')
  const done = deadlines.filter((deadline) => deadline.status === 'done')
  const nextTask = deadlines.find((deadline) => deadline.status === 'todo')
  const average = Math.round(scores.reduce((sum, item) => sum + item.semester, 0) / scores.length)

  const courseOptions = courses.filter((course) =>
    deadlines.some((deadline) => deadline.courseId === course.id),
  )

  const visible = deadlines.filter(
    (deadline) =>
      (courseId === 'all' || deadline.courseId === courseId) &&
      (status === 'all' || deadline.status === status) &&
      matches(query, deadline.title, deadline.course),
  )

  return (
    <>
      <section className="grid-stats" aria-label="Summary of assignments">
        <StatTile
          accent="orange"
          icon="tasks"
          label="Open deadlines"
          value={String(open.length)}
          hint={`${late.length} of them late`}
          hover
        />
        <StatTile
          accent="teal"
          icon="clock"
          label="Next deadline"
          value={nextTask ? nextTask.due.split(', ')[0].split(' ').slice(1).join(' ') : '–'}
          hint={nextTask ? nextTask.title : 'nothing left to do'}
          hover
        />
        <StatTile
          accent="green"
          icon="tasks"
          label="Handed in"
          value={String(done.length)}
          hint="delivered on time"
          hover
        />
        <StatTile
          accent="brand"
          icon="chart"
          label="Average score"
          value={`${average}%`}
          hint="goal 70%"
          hover
        />
      </section>

      <div className="toolbar">
        <p className="panel__meta" aria-live="polite">
          {visible.length} of {deadlines.length} assignments shown
        </p>
        <div className="toolbar__filters">
          <div className="select">
            <label className="sr-only" htmlFor="assignment-course">
              Filter by course
            </label>
            <select
              id="assignment-course"
              className="select__input"
              defaultValue="all"
              onChange={(event) => selectFilter('courseId', event.target.value)}
            >
              <option value="all">All courses</option>
              {courseOptions.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
            <Icon name="chevron" className="select__icon" size={20} />
          </div>
          <div className="select">
            <label className="sr-only" htmlFor="assignment-status">
              Filter by status
            </label>
            <select
              id="assignment-status"
              className="select__input"
              defaultValue="all"
              onChange={(event) => selectFilter('status', event.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon name="chevron" className="select__icon" size={20} />
          </div>
          <AppLink to="/assignments/new" className="button button--primary">
            <Icon name="plus" size={20} />
            New assignment
          </AppLink>
        </div>
      </div>

      <div className="deadline-results">
        <div key={courseId + ':' + status} data-enter={animateEntry ? '' : undefined}>
          {visible.length ? (
            <div className="table-card">
              <table className="table">
                <caption className="sr-only">Assignments with course, deadline and status</caption>
                <thead>
                  <tr>
                    <th scope="col">Assignment</th>
                    <th scope="col">Course</th>
                    <th scope="col">Deadline</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((deadline) => (
                    <tr key={deadline.id}>
                      <th scope="row" className="table__title">
                        <AppLink to={paths.assignment(deadline.id)}>{deadline.title}</AppLink>
                      </th>
                      <td data-label="Course">{deadline.course}</td>
                      <td data-label="Deadline">{deadline.due}</td>
                      <td data-label="Status">
                        <StatusChip status={deadline.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="panel__empty">No assignments found for this choice.</p>
          )}
        </div>
      </div>
    </>
  )
}
