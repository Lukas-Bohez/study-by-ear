import { scores, weekDays } from '../../../data.js'
import { paths } from '../../../router.js'
import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import Ring from '../../../components/charts/Ring/Ring.jsx'
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx'
import NotFoundPage from '../../support/NotFound/NotFoundPage.jsx'
import '../../../styles/screens.css'

// One course: what it is, how far you are, what is coming and who you can contact.
export default function CourseDetailPage({ course, detail, tasks, messages, events }) {
  if (!course)
    return <NotFoundPage what="This course" backTo="/courses" backLabel="To all courses" />

  const courseTasks = tasks.filter((task) => task.courseId === course.id)
  const score = scores.find((item) => item.id === course.id)
  const lessons = events
    .filter((event) => event.title.toLowerCase().includes(course.name.split(' ')[0].toLowerCase()))
    .slice(0, 4)
  const fromTeacher = messages.filter((message) => message.role.includes(course.name.split(' ')[0]))

  return (
    <div className="screen">
      <BackLink to="/courses">All courses</BackLink>

      <div className="detail">
        <div className="detail__main">
          {/* End of the shared element transition from the course card (see CourseCard.jsx). */}
          <div className="shared-course">
            <Panel id="about-course" title="About this course">
              <p className="prose">{detail.description}</p>
              <ul className="topic-list" aria-label="Topics">
                {detail.topics.map((topic) => (
                  <li key={topic} className="topic">
                    {topic}
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <Panel
            id="course-assignments"
            title="Assignments"
            aside={<span className="panel__meta">{courseTasks.length} in total</span>}
          >
            {courseTasks.length ? (
              <ul className="rows">
                {courseTasks.map((task) => (
                  <li key={task.id} className="deadline">
                    <div className="deadline__text">
                      <h3 className="deadline__title">
                        <AppLink to={paths.assignment(task.id)} className="stretched-link">
                          {task.title}
                        </AppLink>
                      </h3>
                      <p className="deadline__meta">{task.due}</p>
                    </div>
                    <StatusChip status={task.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="panel__empty">You have no assignments for this course.</p>
            )}
          </Panel>

          {lessons.length ? (
            <Panel id="course-lessons" title="Lessons this week">
              <ul className="rows">
                {lessons.map((event) => (
                  <li key={event.id} className="calendar-item">
                    <p className="calendar-item__time">
                      <span className="calendar-item__start">{event.start}</span>
                      <span className="calendar-item__end">{event.end}</span>
                    </p>
                    <div className="calendar-item__content">
                      <h3 className="calendar-item__title">{event.title}</h3>
                      <p className="calendar-item__place">
                        {weekDays.find((day) => day.id === event.day)?.long} · {event.place}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <div className="detail__side">
          <Panel id="course-progress" title="Progress">
            <Ring fraction={course.progress / 100} size={120} stroke={8}>
              <span className="ring__percent">{course.progress}%</span>
            </Ring>
            <p className="panel__meta">
              {course.progress === 100
                ? 'Finished'
                : course.progress === 0
                  ? 'Not started yet'
                  : 'of the material done'}
            </p>
            {score ? (
              <p className="panel__meta">
                Score: {score.semester}% this semester ({score.trend >= 0 ? '+' : '−'}
                {Math.abs(score.trend)} this week)
              </p>
            ) : null}
          </Panel>

          <Panel id="course-details" title="Details">
            <dl className="facts">
              <dt>Teacher</dt>
              <dd>{course.teacher}</dd>
              <dt>Lesson</dt>
              <dd>{course.moment}</dd>
              <dt>Room</dt>
              <dd>{detail.room}</dd>
              <dt>Credits</dt>
              <dd>{course.ects} ECTS</dd>
              <dt>Year</dt>
              <dd>{course.year}</dd>
              <dt>Contact</dt>
              <dd>{detail.contact}</dd>
            </dl>
            <div className="page-actions">
              <AppLink to="/messages/new" className="button button--primary">
                Send a message
              </AppLink>
            </div>
          </Panel>

          {fromTeacher.length ? (
            <Panel id="course-messages" title="Messages about this course">
              <ul className="link-list">
                {fromTeacher.map((message) => (
                  <li key={message.id}>
                    <AppLink to={paths.message(message.id)}>{message.subject}</AppLink>
                    <span className="link-list__meta">{message.when}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  )
}
