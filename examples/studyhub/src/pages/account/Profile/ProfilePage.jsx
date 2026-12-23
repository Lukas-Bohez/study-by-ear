import { useState } from 'react'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import { SelectField, TextField } from '../../../components/forms/Fields/Fields.jsx'
import FormLayout from '../../../components/forms/FormLayout/FormLayout.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import { useFormErrors } from '../../../components/forms/useFormErrors.js'
import '../../../styles/screens.css'
import '../Settings/SettingsPage.css'

const tracks = [
  'Web Development · years 2 + 3',
  'Web Development · year 2',
  'Web Development · year 3',
  'Web Development · own programme',
].map((track) => ({
  value: track,
  label: track,
}))

// Your profile: you can change the name and email address, but not the student number.
export default function ProfilePage({ profile, student, onSave, onLogout }) {
  const [form, setForm] = useState(profile)
  const { errors, fail, formRef } = useFormErrors()
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your name the way you want to see it in StudyHub.'
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = 'Enter a valid email address, for example name@school.example.'
    if (Object.keys(next).length) return fail(next)
    onSave({ ...form, name: form.name.trim() })
  }

  return (
    <div className="screen">
      <section className="profile" aria-labelledby="profile-title">
        <span className="profile__avatar" aria-hidden="true">
          {student.initials}
        </span>
        <div className="profile__text">
          <h2 id="profile-title" className="profile__name">
            {student.name}
          </h2>
          <p className="profile__mail">{student.email}</p>
          <p className="profile__track">Student number {student.number}</p>
        </div>
      </section>

      <FormLayout
        side={
          <Panel id="profile-links" title="Go to">
            <ul className="side-list">
              <li>
                <AppLink to="/settings" className="side-list__title">
                  Settings
                </AppLink>
                <span className="side-list__meta">Theme, display and notifications</span>
              </li>
              <li>
                <AppLink to="/notifications" className="side-list__title">
                  Notifications
                </AppLink>
                <span className="side-list__meta">What you missed</span>
              </li>
              <li>
                <AppLink to="/help" className="side-list__title">
                  Help
                </AppLink>
                <span className="side-list__meta">Shortcuts and explanations</span>
              </li>
            </ul>
          </Panel>
        }
      >
        <Panel id="profile-edit" title="Edit your details">
          <form ref={formRef} className="form form-panel" noValidate onSubmit={submit}>
            <TextField
              label="Name"
              required
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              autoComplete="name"
            />
            <TextField
              label="Email address"
              type="email"
              required
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              autoComplete="email"
            />
            <TextField
              label="Phone"
              type="tel"
              value={form.phone}
              onChange={set('phone')}
              autoComplete="tel"
            />
            <SelectField
              label="Programme"
              options={tracks}
              value={form.track}
              onChange={set('track')}
            />
            <TextField
              label="Student number"
              value={student.number}
              disabled
              readOnly
              hint="You cannot change this number."
            />
            <div className="form__actions">
              <button type="submit" className="button button--primary">
                Save
              </button>
              <button type="button" className="button" onClick={onLogout}>
                <Icon name="logout" size={20} />
                Sign out
              </button>
            </div>
          </form>
        </Panel>
      </FormLayout>
    </div>
  )
}
