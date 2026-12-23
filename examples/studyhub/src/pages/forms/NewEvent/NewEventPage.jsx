import { useState } from 'react'
import { eventTypes, TODAY_DAY, weekDays } from '../../../data.js'
import { toMinutes } from '../../../format.js'
import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import FormLayout from '../../../components/forms/FormLayout/FormLayout.jsx'
import { SelectField, TextField } from '../../../components/forms/Fields/Fields.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import { useFormErrors } from '../../../components/forms/useFormErrors.js'
import '../../../styles/screens.css'

const dayOptions = weekDays.map((day) => ({ value: String(day.id), label: day.long }))
const typeOptions = eventTypes.map((type) => ({ value: type, label: type }))

// Add an event to your calendar. The end must be after the start: a rule about two fields together.
export default function NewEventPage({ onAdd, today }) {
  const { errors, fail, formRef } = useFormErrors()
  const [form, setForm] = useState({
    title: '',
    type: 'Study',
    day: String(TODAY_DAY),
    start: '14:00',
    end: '15:00',
    place: '',
  })
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.title.trim())
      next.title = 'Give the event a name, for example “Back-End study group”.'
    if (!form.start) next.start = 'Enter a start time.'
    if (!form.end) next.end = 'Enter an end time.'
    else if (form.start && toMinutes(form.end) <= toMinutes(form.start)) {
      next.end = 'The end must be after the start. Choose a later time.'
    }
    if (Object.keys(next).length) return fail(next)
    onAdd({ ...form, day: Number(form.day), title: form.title.trim(), place: form.place.trim() })
  }

  return (
    <div className="screen">
      <BackLink to="/calendar">Back to the calendar</BackLink>
      <FormLayout
        side={
          <Panel id="today-calendar" title="Already planned today">
            <ul className="side-list">
              {today.map((item) => (
                <li key={item.id}>
                  <span className="side-list__title">{item.title}</span>
                  <span className="side-list__meta">
                    {item.start} to {item.end} · {item.place}
                  </span>
                </li>
              ))}
            </ul>
            <p className="field__hint">Choose a time that does not overlap with these events.</p>
          </Panel>
        }
      >
        <Panel id="new-event" title="New event">
          <form ref={formRef} className="form form-panel" noValidate onSubmit={submit}>
            <TextField
              label="Name"
              required
              value={form.title}
              onChange={set('title')}
              error={errors.title}
              autoComplete="off"
            />
            <div className="form__row">
              <SelectField
                label="Kind"
                options={typeOptions}
                value={form.type}
                onChange={set('type')}
              />
              <SelectField
                label="Day"
                options={dayOptions}
                value={form.day}
                onChange={set('day')}
              />
            </div>
            <div className="form__row">
              <TextField
                label="From"
                type="time"
                required
                value={form.start}
                onChange={set('start')}
                error={errors.start}
              />
              <TextField
                label="To"
                type="time"
                required
                value={form.end}
                onChange={set('end')}
                error={errors.end}
              />
            </div>
            <TextField
              label="Place"
              hint="Optional, for example a room or the library."
              value={form.place}
              onChange={set('place')}
              autoComplete="off"
            />
            <div className="form__actions">
              <button type="submit" className="button button--primary">
                Add to calendar
              </button>
            </div>
          </form>
        </Panel>
      </FormLayout>
    </div>
  )
}
