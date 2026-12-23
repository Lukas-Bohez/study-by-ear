import { useState } from 'react'
import { TextField } from '../../../components/forms/Fields/Fields.jsx'
import { useFormErrors } from '../../../components/forms/useFormErrors.js'
import '../../../styles/screens.css'

// The sign-in screen. There is no server, so any email address with a password works.
export default function LoggedOutPage({ onLogin, firstName }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { errors, fail, formRef } = useFormErrors()

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(email))
      next.email = 'Enter your email address, for example name@school.example.'
    if (!password) next.password = 'Enter your password. Any password works in this demo.'
    if (Object.keys(next).length) return fail(next)
    onLogin()
  }

  return (
    <main id="main" className="login">
      <section className="login__card" aria-labelledby="page-title">
        <p className="login__brand">
          <span className="sidebar__logo" aria-hidden="true">
            S
          </span>
          StudyHub
        </p>
        <div>
          <h1 id="page-title" className="topbar__title" tabIndex={-1}>
            See you soon, {firstName}
          </h1>
          <p className="panel__meta">Demo. Use a made-up email address and password.</p>
        </div>
        <form ref={formRef} className="form" noValidate onSubmit={submit}>
          <TextField
            label="Email address"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
            autoComplete="off"
          />
          <TextField
            label="Password"
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
            autoComplete="new-password"
          />
          <button type="submit" className="button button--primary">
            Sign in
          </button>
        </form>
      </section>
    </main>
  )
}
