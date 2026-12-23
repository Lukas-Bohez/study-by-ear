import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router'
import '@fontsource-variable/inter'

// The order matters: tokens.css declares the @layer order, so it comes first.
import './styles/tokens.css'
import './styles/reset.css'
import './styles/global.css'
import './styles/accents.css'
import './styles/controls.css'
import './styles/chips.css'
import App from './App.jsx'
import './styles/features.css'
import './styles/responsive.css'
import './styles/motion.css'

// GitHub Pages serves static files. Hash routes keep screen links and refreshes working there.
const Router = import.meta.env.MODE === 'pages' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* React Router has to render the new route inside the native snapshot. */}
    <Router useTransitions={false}>
      <App />
    </Router>
  </StrictMode>,
)
