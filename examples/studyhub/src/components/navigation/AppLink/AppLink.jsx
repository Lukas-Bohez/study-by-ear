import { Link } from 'react-router'
import { useViewNavigate } from '../../../router.js'
import '../../../styles/Links.css'

// The <Link> of React Router (a real <a href>), with a view transition for a normal click.
// Middle click, Ctrl+click, "open in new tab" and copying keep working.
export default function AppLink({ to, className, children, onClick, onBeforeCapture, ...rest }) {
  const navigate = useViewNavigate()
  return (
    <Link
      to={to}
      className={className}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
          return
        if (rest.target && rest.target !== '_self') return
        event.preventDefault()
        const link = event.currentTarget
        navigate(to, { prepareCapture: onBeforeCapture && (() => onBeforeCapture(link)) })
      }}
      {...rest}
    >
      {children}
    </Link>
  )
}
