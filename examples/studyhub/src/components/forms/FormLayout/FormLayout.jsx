// The layout of a form screen: the form on the left, a narrow column with help or
// context on the right. That way a short form never stands alone in a wide empty page.
// On a narrow screen the side column moves below the form (see .detail in screens.css).
export default function FormLayout({ side, children }) {
  return (
    <div className="detail form-layout">
      <div className="detail__main">{children}</div>
      <div className="detail__side">{side}</div>
    </div>
  )
}
