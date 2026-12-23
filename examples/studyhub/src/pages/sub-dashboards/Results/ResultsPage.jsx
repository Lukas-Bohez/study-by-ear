import { useState } from 'react'
import { courses, rangeOptions, scores, stats } from '../../../data.js'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import Ring from '../../../components/charts/Ring/Ring.jsx'
import ScoreChart from '../../../components/charts/ScoreChart/ScoreChart.jsx'
import './ResultsPage.css'

const gapText = (value, target) => {
  const gap = value - target
  if (gap === 0) return 'exactly on your goal'
  const unit = Math.abs(gap) === 1 ? 'percentage point' : 'percentage points'
  return gap > 0 ? `${gap} ${unit} above your goal` : `${-gap} ${unit} below your goal`
}

const trendText = (trend) => (trend >= 0 ? `Rising: +${trend}` : `Falling: −${-trend}`)

export default function ResultsPage({ scoreTarget, onScoreTargetChange }) {
  const [range, setRange] = useState('week')
  const period = rangeOptions.find((option) => option.id === range)
  const { earned, total } = stats.credits
  const rows = scores.map((score) => ({
    ...score,
    value: score[range],
    course: courses.find((course) => course.id === score.id),
  }))

  return (
    <>
      <div className="results-row">
        <ScoreChart
          scores={scores}
          range={range}
          onRangeChange={setRange}
          target={scoreTarget}
          onTargetChange={onScoreTargetChange}
          showPeriodInTitle
          variant="large"
        />

        <Panel id="credits" title="Credits">
          <div className="credits">
            <Ring fraction={earned / total} size={176} stroke={8}>
              <span className="credits__value">{earned}</span>
              <span className="credits__of">of {total} ECTS</span>
            </Ring>
            <p className="credits__text">
              {Math.round((earned / total) * 100)}% of your credits for this academic year are done.
              Another {total - earned} to earn in semester 2.
            </p>
          </div>
        </Panel>
      </div>

      <section className="results-table" aria-labelledby="results-title">
        <h2 id="results-title" className="results-table__title">
          Results per course · {period.label}
        </h2>
        <div className="table-card">
          <table className="table">
            <caption className="sr-only">
              {period.caption}: scores per course compared with your goal
            </caption>
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Score</th>
                <th scope="col">Compared with your goal</th>
                <th scope="col">Credits</th>
                <th scope="col">Trend this week</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className="table__title">
                    {row.course.name}
                  </th>
                  <td data-label="Score">{row.value}%</td>
                  <td data-label="Compared with your goal" data-below={row.value < scoreTarget}>
                    {gapText(row.value, scoreTarget)}
                  </td>
                  <td data-label="Credits">{row.course.ects} ECTS</td>
                  <td data-label="Trend this week">{trendText(row.trend)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
