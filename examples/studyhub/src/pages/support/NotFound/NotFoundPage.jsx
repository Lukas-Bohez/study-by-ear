import BackLink from '../../../components/navigation/BackLink/BackLink.jsx'
import '../../../styles/screens.css'

// A page or thing that does not exist (any more): say what is wrong and offer a way back.
export default function NotFoundPage({
  what = 'This page',
  backTo = '/',
  backLabel = 'Back to the overview',
}) {
  return (
    <div className="screen">
      <BackLink to={backTo}>{backLabel}</BackLink>
      <section className="panel" aria-labelledby="not-found-title">
        <h2 id="not-found-title" className="panel__title">
          {what} does not exist
        </h2>
        <p className="prose">
          The address is wrong, or what you were looking for was removed. Go back and choose a
          screen in the menu.
        </p>
      </section>
    </div>
  )
}
