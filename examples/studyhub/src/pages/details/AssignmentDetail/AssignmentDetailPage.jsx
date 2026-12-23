import { useState } from 'react'
import { courses } from '../../../data.js'
import { paths } from '../../../router.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import ConfirmDialog from '../../../components/feedback/ConfirmDialog/ConfirmDialog.jsx'
import { CheckField, TextAreaField } from '../../../components/forms/Fields/Fields.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx'
import NotFoundPage from '../../support/NotFound/NotFoundPage.jsx'
import '../../../styles/screens.css'

// One assignment: what is asked, the steps to check off, your own notes and the buttons to
// hand it in or delete it. A checked step is kept as long as the page is open.
export default function AssignmentDetailPage({ task, onStatus, onStep, onNotes, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  if (!task) {
    return (
      <NotFoundPage what="This assignment" backTo="/assignments" backLabel="To all assignments" />
    )
  }

  const course = courses.find((item) => item.id === task.courseId)
  const doneSteps = task.steps.filter((step) => step.done).length
  const isDone = task.status === 'done'

  return (
    <div className="screen">
      <BackLink to="/assignments">All assignments</BackLink>

      <div className="detail">
        <div className="detail__main">
          <Panel
            id="assignment-what"
            title="What do you have to do?"
            aside={<StatusChip status={task.status} />}
          >
            <p className="prose">{task.description}</p>
          </Panel>

          <Panel
            id="assignment-steps"
            title="Steps"
            aside={
              <span className="panel__meta" aria-live="polite">
                {doneSteps} of {task.steps.length} done
              </span>
            }
          >
            <ul className="step-list">
              {task.steps.map((step) => (
                <li key={step.id}>
                  <CheckField
                    label={step.text}
                    checked={step.done}
                    onChange={() => onStep(task.id, step.id)}
                  />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel id="assignment-notes" title="Notes">
            <TextAreaField
              label="Your own notes about this assignment"
              hint="They are kept as long as StudyHub is open."
              value={task.notes}
              onChange={(event) => onNotes(task.id, event.target.value)}
              rows={5}
            />
          </Panel>
        </div>

        <div className="detail__side">
          <Panel id="assignment-details" title="Details">
            <dl className="facts">
              <dt>Course</dt>
              <dd>
                {course ? (
                  <AppLink to={paths.course(course.id)}>{course.name}</AppLink>
                ) : (
                  task.course
                )}
              </dd>
              <dt>Deadline</dt>
              <dd>{task.due}</dd>
              <dt>Estimated time</dt>
              <dd>{task.effort} hours</dd>
              {task.priority ? (
                <>
                  <dt>Priority</dt>
                  <dd>{task.priority === 'high' ? 'High' : 'Normal'}</dd>
                </>
              ) : null}
            </dl>
            <div className="page-actions">
              {isDone ? (
                <button type="button" className="button" onClick={() => onStatus(task.id, 'todo')}>
                  Reopen
                </button>
              ) : (
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => onStatus(task.id, 'done')}
                >
                  <Icon name="check" size={20} />
                  Mark as handed in
                </button>
              )}
              <button type="button" className="button" onClick={() => setConfirming(true)}>
                <Icon name="trash" size={20} />
                Delete
              </button>
            </div>
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this assignment?"
        text={`“${task.title}” disappears from your list. You cannot undo this.`}
        confirmLabel="Delete"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false)
          onDelete(task.id)
        }}
      />
    </div>
  )
}
