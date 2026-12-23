import { useState } from 'react'
import { recipients } from '../../../data.js'
import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import FormLayout from '../../../components/forms/FormLayout/FormLayout.jsx'
import {
  CheckField,
  SelectField,
  TextAreaField,
  TextField,
} from '../../../components/forms/Fields/Fields.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import { useFormErrors } from '../../../components/forms/useFormErrors.js'
import '../../../styles/screens.css'

const options = recipients.map((recipient) => ({
  value: recipient.id,
  label: `${recipient.name} · ${recipient.role}`,
}))

// A new message, a reply (?reply=m1) or a forwarded message (?forward=m1).
export default function NewMessagePage({ messages, replyTo, forward, onSend }) {
  const original = messages.find((message) => message.id === (replyTo ?? forward))
  const replyRecipient =
    original && recipients.find((recipient) => recipient.name === original.sender)

  const [form, setForm] = useState({
    toId: replyTo && replyRecipient ? replyRecipient.id : '',
    subject: original ? `${replyTo ? 'Re' : 'Fwd'}: ${original.subject}` : '',
    body: forward && original ? `\n\n— Forwarded message —\n${original.body.join('\n')}` : '',
    copy: false,
  })
  const [attachment, setAttachment] = useState(null)
  const { errors, fail, formRef } = useFormErrors()
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.toId) next.toId = 'Choose who gets the message.'
    if (!form.subject.trim())
      next.subject = 'Give the message a subject, so the reader knows what it is about.'
    if (!form.body.trim()) next.body = 'Write a message. A few sentences are enough.'
    if (Object.keys(next).length) return fail(next)
    onSend({ ...form, subject: form.subject.trim(), body: form.body.trim(), attachment })
  }

  return (
    <div className="screen">
      <BackLink to="/messages">Back to messages</BackLink>
      <FormLayout
        side={
          <>
            <Panel id="message-tips" title="A good message">
              <ul className="tip-list">
                <li>Say what it is about in the subject, for example “Question about lab 6”.</li>
                <li>Ask one question per message. That gets the fastest answer.</li>
                <li>Name your course and assignment, so the teacher does not have to search.</li>
              </ul>
            </Panel>
            <Panel id="message-recipients" title="Possible recipients">
              <ul className="side-list">
                {recipients.map((recipient) => (
                  <li key={recipient.id}>
                    <span className="side-list__title">{recipient.name}</span>
                    <span className="side-list__meta">{recipient.role}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </>
        }
      >
        <Panel
          id="new-message"
          title={replyTo ? 'Write a reply' : forward ? 'Forward a message' : 'New message'}
        >
          <form ref={formRef} className="form form-panel" noValidate onSubmit={submit}>
            <SelectField
              label="To"
              required
              placeholder="Choose a recipient"
              options={options}
              value={form.toId}
              onChange={set('toId')}
              error={errors.toId}
            />
            <TextField
              label="Subject"
              required
              value={form.subject}
              onChange={set('subject')}
              error={errors.subject}
              autoComplete="off"
            />
            <TextAreaField
              label="Message"
              required
              value={form.body}
              onChange={set('body')}
              error={errors.body}
              rows={8}
            />
            <div className="field">
              <label className="field__label" htmlFor="attachment">
                Attachment
              </label>
              <input
                id="attachment"
                className="field__input"
                type="file"
                aria-describedby="attachment-hint"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  setAttachment(
                    file ? { name: file.name, size: `${Math.ceil(file.size / 1024)} kB` } : null,
                  )
                }}
              />
              <p id="attachment-hint" className="field__hint">
                {attachment
                  ? `Chosen: ${attachment.name}`
                  : 'Optional. The demo only shows the file name and size.'}
              </p>
            </div>
            <CheckField
              label="Keep a copy in my inbox"
              checked={form.copy}
              onChange={(event) =>
                setForm((current) => ({ ...current, copy: event.target.checked }))
              }
            />
            <div className="form__actions">
              <button type="submit" className="button button--primary">
                Send
              </button>
            </div>
          </form>
        </Panel>
      </FormLayout>
    </div>
  )
}
