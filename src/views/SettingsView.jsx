import {
  CircleOff,
  Database,
  Download,
  MoonStar,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { EmptyState } from '../components/EmptyState'
import { ThemePicker } from '../components/ThemePicker'
import { ToggleSwitch } from '../components/ToggleSwitch'
import { useFinance } from '../context/useFinance'
import { exportTransactionsAsJson, getRecentTransactions } from '../utils/finance'
import { getColorModeLabel, getThemeConfig } from '../utils/themes'

export function SettingsView() {
  const { state, dispatch } = useFinance()
  const recentTransactions = getRecentTransactions(state.transactions, 3)
  const activeTheme = getThemeConfig(state.theme)
  const managedEntities =
    state.transactions.length + state.budgetGoals.length + state.savingsGoals.length

  function handleResetDemoState() {
    const shouldReset = window.confirm(
      'Restore the original demo dataset and clear your current filters?',
    )

    if (!shouldReset) {
      return
    }

    dispatch({ type: 'RESET_DEMO_DATA' })
  }

  return (
    <div className="view-stack">
      <section className="section-banner hero-banner settings-hero animate-rise">
        <div className="hero-banner__content">
          <p className="eyebrow">Settings</p>
          <h3>Appearance and alerts live in one tidy workspace.</h3>
          <p>
            Theme selection now lives here only, while dark mode and notifications
            remain easy to manage from the same page.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Theme palette</span>
              <strong>{activeTheme.label}</strong>
            </div>
            <div>
              <span>Theme mode</span>
              <strong>{getColorModeLabel(state.colorMode)}</strong>
            </div>
            <div>
              <span>Notifications</span>
              <strong>{state.notificationsEnabled ? 'Enabled' : 'Muted'}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual settings-hero__visual" aria-hidden="true">
          <div className="hero-visual-card hero-visual-card--main">
            <span>Selected palette</span>
            <strong>{activeTheme.label}</strong>
            <small>Theme palette can be changed only from settings</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Recent activity</span>
              <strong>{recentTransactions.length}</strong>
            </div>
            <div>
              <span>Saved records</span>
              <strong>{managedEntities}</strong>
            </div>
          </div>

          <div className="hero-visual-card hero-checklist">
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Palette picker lives only in settings</span>
            </div>
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Dark mode and notifications controlled here</span>
            </div>
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Reset and backup controls ready</span>
            </div>
          </div>
        </div>
      </section>

      <section className="settings-grid">
        <article
          className="panel settings-card settings-card--wide animate-rise"
          style={{ '--delay': '0ms' }}
        >
          <Palette size={18} />
          <h3>Color themes</h3>
          <p>
            Pick the palette you like best. Theme selection is intentionally kept
            here so appearance controls stay in one place.
          </p>

          <ThemePicker
            value={state.theme}
            colorMode={state.colorMode}
            onChange={(nextTheme) =>
              dispatch({
                type: 'SET_THEME',
                payload: nextTheme,
              })
            }
          />

          <div className="settings-card__detail">
            <span>Selected palette</span>
            <strong>{activeTheme.label}</strong>
          </div>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '80ms' }}>
          <MoonStar size={18} />
          <h3>Appearance & alerts</h3>
          <p>
            Dark mode and notifications are intentionally scoped to settings so they
            are easy to find and do not clutter the rest of the app.
          </p>

          <div className="settings-toggle-group">
            <ToggleSwitch
              id="dark-mode-toggle"
              label="Dark mode"
              description="Switch the current palette between light and dark surfaces."
              checked={state.colorMode === 'dark'}
              onChange={() => dispatch({ type: 'TOGGLE_COLOR_MODE' })}
            />
            <ToggleSwitch
              id="notifications-toggle"
              label="Notifications"
              description="Store whether alerts should be enabled for future notification hooks."
              checked={state.notificationsEnabled}
              onChange={(isEnabled) =>
                dispatch({
                  type: 'SET_NOTIFICATIONS_ENABLED',
                  payload: isEnabled,
                })
              }
            />
          </div>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '160ms' }}>
          <ShieldCheck size={18} />
          <h3>Role simulation</h3>
          <p>
            Keep the RBAC demo accessible on every screen size by switching between
            Viewer and Admin here as well.
          </p>
          <div className="segmented-control">
            <button
              className={state.role === 'viewer' ? 'is-active' : ''}
              type="button"
              onClick={() => dispatch({ type: 'SET_ROLE', payload: 'viewer' })}
            >
              Viewer
            </button>
            <button
              className={state.role === 'admin' ? 'is-active' : ''}
              type="button"
              onClick={() => dispatch({ type: 'SET_ROLE', payload: 'admin' })}
            >
              Admin
            </button>
          </div>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '240ms' }}>
          <Database size={18} />
          <h3>Persistence</h3>
          <p>
            Transaction edits, filters, appearance, and alert settings are stored in
            local storage.
          </p>
          <div className="settings-card__detail">
            <span>Saved transactions</span>
            <strong>{state.transactions.length}</strong>
          </div>
          <div className="settings-card__detail">
            <span>Current role</span>
            <strong>{state.role}</strong>
          </div>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '320ms' }}>
          <Download size={18} />
          <h3>Backup export</h3>
          <p>Export the current frontend state as JSON for review or submission backup.</p>
          <button
            className="ghost-button"
            type="button"
            onClick={() => exportTransactionsAsJson(state)}
          >
            Download JSON backup
          </button>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '400ms' }}>
          <CircleOff size={18} />
          <h3>Reset demo state</h3>
          <p>Restore the original mock dataset after testing CRUD actions and filters.</p>
          <button className="ghost-button" type="button" onClick={handleResetDemoState}>
            Restore original data
          </button>
        </article>
      </section>

      <section className="panel checklist-panel animate-rise" style={{ '--delay': '120ms' }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Quick validation</p>
            <h3>Settings snapshot</h3>
            <p className="panel-subtitle">
              A quick glance at your selected palette, alert preference, and latest records.
            </p>
          </div>
        </div>

        <div className="checklist-summary">
          <div className="settings-card__detail">
            <span>Active palette</span>
            <strong>{activeTheme.label}</strong>
          </div>
          <div className="settings-card__detail">
            <span>Theme mode</span>
            <strong>{getColorModeLabel(state.colorMode)}</strong>
          </div>
          <div className="settings-card__detail">
            <span>Notifications</span>
            <strong>{state.notificationsEnabled ? 'Enabled' : 'Muted'}</strong>
          </div>
        </div>

        {recentTransactions.length ? (
          <div className="checklist-grid">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="checklist-item">
                <Sparkles size={14} />
                <span>{`${transaction.description} - ${transaction.date}`}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No recent records"
            description="Recent transactions will appear here after activity is added to the dataset."
          />
        )}
      </section>
    </div>
  )
}
