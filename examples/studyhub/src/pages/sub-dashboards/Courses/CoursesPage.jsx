import { useViewState } from '../../../router.js'
import { courses } from '../../../data.js'
import CourseCard from '../../../components/dashboard/CourseCard/CourseCard.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import './CoursesPage.css'

const SECTIONS = [
  { tab: 'current', title: 'Current' },
  { tab: 'upcoming', title: 'Upcoming · semester 2' },
  { tab: 'archived', title: 'Archived · finished' },
]

const YEARS = [
  { id: 'all', label: 'All courses' },
  { id: 2, label: 'Second year' },
  { id: 3, label: 'Third year' },
]

const SORTS = {
  name: { label: 'Sort by name', compare: (a, b) => a.name.localeCompare(b.name, 'en') },
  progress: { label: 'Sort by progress', compare: (a, b) => b.progress - a.progress },
}

export default function CoursesPage({ query, matches }) {
  const [year, setYear] = useViewState('all')
  const [sort, setSort] = useViewState('name')

  const visible = courses
    .filter(
      (course) =>
        (year === 'all' || course.year === year) && matches(query, course.name, course.teacher),
    )
    .sort(SORTS[sort].compare)

  return (
    <>
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filter by year">
          {YEARS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="tab"
              aria-pressed={item.id === year}
              onClick={() => setYear(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="select">
          <label className="sr-only" htmlFor="course-sort">
            Sort
          </label>
          <select
            id="course-sort"
            className="select__input"
            defaultValue="name"
            onChange={(event) => setSort(event.target.value)}
          >
            {Object.entries(SORTS).map(([id, item]) => (
              <option key={id} value={id}>
                {item.label}
              </option>
            ))}
          </select>
          <Icon name="chevron" className="select__icon" size={20} />
        </div>
      </div>

      {SECTIONS.map((section) => {
        const items = visible.filter((course) => course.tab === section.tab)
        if (!items.length) return null
        return (
          <section
            key={section.tab}
            className="course-group"
            data-view-panel
            style={{ '--view-panel': `courses-${section.tab}` }}
            aria-labelledby={`group-${section.tab}`}
          >
            <h2 id={`group-${section.tab}`} className="course-group__title">
              {section.title} · {items.length} {items.length === 1 ? 'course' : 'courses'}
            </h2>
            <ul className="course-group__list">
              {items.map((course) => (
                <li key={course.id} className="course-group__item">
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {visible.length === 0 ? (
        <p className="panel__empty" data-view-panel>
          No courses found for this choice.
        </p>
      ) : null}
    </>
  )
}
