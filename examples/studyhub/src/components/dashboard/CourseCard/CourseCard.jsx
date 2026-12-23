import { paths } from '../../../router.js'
import AppLink from '../../navigation/AppLink/AppLink.jsx'
import './CourseCard.css'

// Only the clicked card shares its name with the detail in features.css.
// Clear the mark once the browser has captured the old view.
let clearSharedSource
const markAsSharedElement = (link) => {
  clearSharedSource?.()
  const card = link.closest('.course-card')
  if (!card) return
  card.setAttribute('data-view-source', '')
  const clear = () => {
    if (clearSharedSource !== clear) return
    card.removeAttribute('data-view-source')
    clearSharedSource = undefined
  }
  clearSharedSource = clear
  return clear
}

export default function CourseCard({ course }) {
  const { id, name, teacher, moment, year, ects, progress, accent, tab } = course
  return (
    <article className="course-card" data-accent={accent}>
      <div className="course-card__cover" aria-hidden="true">
        <span className="course-card__pill">
          Year {year} · {ects} ECTS
        </span>
      </div>
      <div className="course-card__body">
        {/* The title is the link; its ::after covers the whole card (Links.css), so the card is clickable. */}
        <h3 className="course-card__title">
          <AppLink
            to={paths.course(id)}
            className="stretched-link"
            onBeforeCapture={markAsSharedElement}
          >
            {name}
          </AppLink>
        </h3>
        <p className="course-card__meta">
          {teacher} · {moment}
        </p>
        <div className="course-card__progress">
          {/* A finished course only shows "Finished": a bar at 100% says nothing more. */}
          {tab === 'archived' ? (
            <span className="course-card__percent">Finished</span>
          ) : (
            <>
              <div
                className="progress"
                role="progressbar"
                aria-label={`Progress in ${name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                style={{ '--value': progress }}
              >
                <span className="progress__fill" />
              </div>
              <span className="course-card__percent">{progress}%</span>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
