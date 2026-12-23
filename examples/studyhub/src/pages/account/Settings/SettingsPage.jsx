import AppLink from '../../../components/navigation/AppLink/AppLink.jsx'
import Icon from '../../../components/ui/Icon/Icon.jsx'
import Panel from '../../../components/layout/Panel/Panel.jsx'
import '../../../styles/screens.css'
import './SettingsPage.css'

const THEMES = [
  {
    id: 'light',
    value: 'light',
    label: 'Light',
    hint: 'Bright background, ideal during the day',
    icon: 'sun',
  },
  {
    id: 'dark',
    value: 'dark',
    label: 'Dark',
    hint: 'Easy on your eyes in the evening',
    icon: 'moon',
  },
  {
    id: 'system',
    value: null,
    label: 'System',
    hint: 'Follows the setting of your device',
    icon: 'settings',
  },
]

const PREFS = [
  { key: 'compact', label: 'Compact display', hint: 'Less white space, more content per screen' },
  {
    key: 'reduceMotion',
    label: 'Reduce animations',
    hint: 'Change screens and controls instantly',
  },
  {
    key: 'slowMotion',
    label: 'Slow down animations',
    hint: 'Slower transitions for a demonstration',
  },
  {
    key: 'characterShortcuts',
    label: 'Single-key shortcuts',
    hint: 'Use / to search and ? for help',
  },
  {
    key: 'notifyDeadlines',
    label: 'Notifications about deadlines',
    hint: 'Show deadlines on the notifications screen',
  },
  {
    key: 'notifyMessages',
    label: 'Notifications about messages from teachers',
    hint: 'Show unread messages on the notifications screen',
  },
]

export default function SettingsPage({ theme, onTheme, prefs, onPref, onLogout }) {
  return (
    <>
      <Panel id="account" title="Account">
        <p className="settings__hint">
          You can change your name, email address and programme in your profile.
        </p>
        <div className="page-actions">
          <AppLink to="/profile" className="button button--primary">
            Open profile
          </AppLink>
          <button type="button" className="button" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </Panel>

      <div className="grid-panels settings-row">
        <Panel id="theme" title="Theme">
          <p className="settings__hint">Choose how StudyHub looks. System follows your device.</p>
          <fieldset className="theme-options">
            <legend className="sr-only">Theme</legend>
            {THEMES.map((item) => (
              <label key={item.id} className="theme-option">
                <input
                  className="theme-option__input"
                  type="radio"
                  name="theme"
                  value={item.id}
                  checked={theme === item.value}
                  onChange={(event) => onTheme(item.value, event.currentTarget.closest('label'))}
                />
                <Icon name={item.icon} />
                <span className="theme-option__text">
                  <span className="theme-option__name">{item.label}</span>
                  <span className="theme-option__hint">{item.hint}</span>
                </span>
                <span className="theme-option__chosen">Chosen</span>
              </label>
            ))}
          </fieldset>
        </Panel>

        <Panel id="preferences" title="Display and notifications">
          <p className="settings__hint settings__motion-note">
            Your device asks for less motion. StudyHub follows that preference.
          </p>
          <ul className="prefs">
            {PREFS.map((pref) => (
              <li key={pref.key}>
                <label className="pref">
                  <span className="pref__text">
                    <span className="pref__name" id={`pref-${pref.key}-name`}>
                      {pref.label}
                    </span>
                    <span className="pref__hint" id={`pref-${pref.key}-hint`}>
                      {pref.hint}
                    </span>
                  </span>
                  <input
                    id={`pref-${pref.key}`}
                    className="sr-only switch"
                    type="checkbox"
                    role="switch"
                    aria-labelledby={`pref-${pref.key}-name`}
                    aria-describedby={`pref-${pref.key}-hint`}
                    checked={prefs[pref.key]}
                    onChange={(event) => onPref(pref.key, event.target.checked)}
                  />
                  <span className="switch__track" aria-hidden="true" />
                </label>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
