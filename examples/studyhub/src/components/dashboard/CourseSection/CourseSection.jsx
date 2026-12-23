import { courseTabs } from '../../../data.js'
import { useViewState } from '../../../router.js'
import CourseCard from '../CourseCard/CourseCard.jsx'
import AppLink from '../../navigation/AppLink/AppLink.jsx'
import './CourseSection.css'

export default function CourseSection({ courses, query, matches }) {
  const [tab, selectTab] = useViewState('current', 'course-list')

  const visible = courses.filter(
    (course) => course.tab === tab && matches(query, course.name, course.teacher),
  )

  return (
    <section id="courses" className="courses" aria-labelledby="courses-title">
      <header className="courses__header">
        <h2 id="courses-title" className="courses__title">
          My courses
        </h2>
        <div className="tabs" role="group" aria-label="Kind of courses">
          {courseTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className="tab"
              aria-pressed={item.id === tab}
              onClick={() => selectTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <AppLink to="/courses" className="panel__link courses__link">
          All courses
        </AppLink>
      </header>

      <ul className="courses__list" aria-live="polite">
        {visible.map((course) => (
          <li key={course.id} className="courses__item">
            <CourseCard course={course} />
          </li>
        ))}
        {visible.length === 0 ? (
          <li className="courses__empty">No courses found for this search.</li>
        ) : null}
      </ul>
    </section>
  )
}
