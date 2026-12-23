import { TODAY, examDetails } from '../../../data.js'
import { CheckField } from '../../../components/forms/Fields/Fields.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import '../../../styles/screens.css'

const MS_PER_DAY = 24 * 60 * 60 * 1000
const daysUntil = (date) => Math.ceil((new Date(`${date}T00:00:00`) - TODAY) / MS_PER_DAY)

// All exams with a countdown and a preparation list to check off. Every exam is a <details>:
// opening it works natively, without JavaScript, with the keyboard and for a screen reader.
export default function ExamsPage({ exams, done, onToggle }) {
  return (
    <div className="screen">
      <Panel
        id="exam-list"
        title="Exams in January"
        aside={<span className="panel__meta">{exams.length} exams</span>}
      >
        <ul className="notice-list">
          {exams.map((exam) => {
            const detail = examDetails[exam.id]
            const finished = detail.prep.filter((_, index) => done[`${exam.id}-${index}`]).length
            return (
              <li key={exam.id}>
                <details className="exam-details" name="exams">
                  <summary className="exam-details__summary">
                    <span className="exam__date" data-accent="orange">
                      <span className="exam__day">{exam.day}</span>
                      <span className="exam__month">{exam.month}</span>
                    </span>
                    <span className="exam-details__text">
                      <span className="exam__title">{exam.title}</span>
                      <span className="exam__meta">{exam.meta}</span>
                    </span>
                    <span className="chip" data-status="todo">
                      in {daysUntil(exam.date)} days
                    </span>
                  </summary>
                  <div className="exam-details__body">
                    <p className="prose">{detail.note}</p>
                    <h3 className="group-title">
                      Preparation{' '}
                      <span className="panel__meta">
                        {finished} of {detail.prep.length} done
                      </span>
                    </h3>
                    <ul className="step-list">
                      {detail.prep.map((item, index) => (
                        <li key={item}>
                          <CheckField
                            label={item}
                            checked={Boolean(done[`${exam.id}-${index}`])}
                            onChange={() => onToggle(exam.id, index)}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      </Panel>
    </div>
  )
}
