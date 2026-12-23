import AppLink from '../AppLink/AppLink.jsx'
import Icon from '../../ui/Icon/Icon.jsx'
import './BackLink.css'

// The way back to the previous screen. Always the first element of a detail or form screen.
export default function BackLink({ to, children }) {
  return (
    <AppLink to={to} className="back-link">
      <Icon name="arrow-left" size={20} />
      {children}
    </AppLink>
  )
}
