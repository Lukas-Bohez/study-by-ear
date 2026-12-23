import { useState } from 'react'
import { courses } from '../../../data.js'
import { paths } from '../../../router.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import FormLayout from '../../../components/forms/FormLayout/FormLayout.jsx'
import {
  CheckField,
  RadioGroup,
  SelectField,
  TextAreaField,
  TextField,
} from '../../../components/forms/Fields/Fields.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import { useFormErrors } from '../../../components/forms/useFormErrors.js'
import '../../../styles/screens.css'

const courseOptions = courses
  .filter((course) => course.tab === 'current')
  .map((course) => ({ value: course.id, label: course.name }))

// Write down a new assignment. A dropdown for a choice from known values, radios for one choice
// from a small list, and checkboxes for something that only counts after "Add". (A switch does not belong here:
// it is for a setting that works at once, as on Settings.)
export default function NewAssignmentPage({ onAdd, tasks }) {
  const { errors, fail, formRef } = useFormErrors()
  const upcoming = tasks.filter((task) => task.status !== 'done').slice(0, 4)
  const [form, setForm] = useState({
    title: '',
    courseId: '',
    date: '',
    time: '23:59',
    description: '',
    priority: 'normal',
    started: false,
    reminder: true,
  })
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.title.trim()) next.title = 'Give the assignment a title, for example “Finish lab 6”.'
    if (!form.courseId) next.courseId = 'Choose the course this assignment belongs to.'
    if (!form.date) next.date = 'Choose a deadline. Type the date or use the date picker.'
    if (Object.keys(next).length) return fail(next)
    onAdd({ ...form, title: form.title.trim(), description: form.description.trim() })
  }

  return (
    <div className="screen">
      <BackLink to="/assignments">All assignments</BackLink>
      <FormLayout
        side={
          <Panel id="upcoming-deadlines" title="Upcoming deadlines">
            <ul className="side-list">
              {upcoming.map((task) => (
                <li key={task.id}>
                  <AppLink to={paths.assignment(task.id)} className="side-list__title">
                    {task.title}
                  </AppLink>
                  <span className="side-list__meta">
                    {task.course} · {task.due}
                  </span>
                </li>
              ))}
            </ul>
            <p className="field__hint">
              Check that your new deadline does not clash with another one.
            </p>
          </Panel>
        }
      >
        <Panel id="new-assignment" title="New assignment">
          <form ref={formRef} className="form form-panel" noValidate onSubmit={submit}>
            <TextField
              label="Title"
              required
              value={form.title}
              onChange={set('title')}
              error={errors.title}
              autoComplete="off"
            />
            <SelectField
              label="Course"
              required
              placeholder="Choose a course"
              options={courseOptions}
              value={form.courseId}
              onChange={set('courseId')}
              error={errors.courseId}
            />
            <div className="form__row">
              <TextField
                label="Deadline"
                type="date"
                required
                value={form.date}
                onChange={set('date')}
                error={errors.date}
              />
              <TextField label="Time" type="time" value={form.time} onChange={set('time')} />
            </div>
            <TextAreaField
              label="Description"
              hint="Optional. One or two sentences about what has to be done."
              value={form.description}
              onChange={set('description')}
              rows={4}
            />
            <RadioGroup
              legend="Priority"
              name="priority"
              value={form.priority}
              onChange={(value) => setForm((current) => ({ ...current, priority: value }))}
              options={[
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
              ]}
            />
            <CheckField
              label="I have already started"
              hint="Only counts once you add the assignment."
              checked={form.started}
              onChange={(event) =>
                setForm((current) => ({ ...current, started: event.target.checked }))
              }
            />
            <CheckField
              label="Include in StudyHub notifications"
              hint="Only counts once you add the assignment."
              checked={form.reminder}
              onChange={(event) =>
                setForm((current) => ({ ...current, reminder: event.target.checked }))
              }
            />
            <div className="form__actions">
              <button type="submit" className="button button--primary">
                Add
              </button>
            </div>
          </form>
        </Panel>
      </FormLayout>
    </div>
  )
}
