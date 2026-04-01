import {
  CircleOff,
  Database,
  Download,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { EmptyState } from '../components/EmptyState'
import { useFinance } from '../context/useFinance'
import {
  exportTransactionsAsJson,
  formatCurrency,
  getRecentTransactions,
} from '../utils/finance'

export function SettingsView() {
  const { state, dispatch } = useFinance()
  const recentTransactions = getRecentTransactions(state.transactions, 3)
  const trackedBalance = state.transactions.reduce(
    (runningTotal, transaction) => runningTotal + transaction.amount,
    0,
  )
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
          <h3>Polish controls and submission-ready housekeeping.</h3>
          <p>
            Theme, persistence, and reset behavior are surfaced here so the demo
            can be tested quickly without touching the code.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Theme mode</span>
              <strong>{state.theme === 'dark' ? 'Dark mode' : 'Light mode'}</strong>
            </div>
            <div>
              <span>Current role</span>
              <strong>{state.role === 'admin' ? 'Admin access' : 'Viewer access'}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual settings-hero__visual" aria-hidden="true">
          <div className="hero-visual-card hero-visual-card--main">
            <span>Tracked balance</span>
            <strong className="financial-number">{formatCurrency(trackedBalance)}</strong>
            <small>{managedEntities} managed entities stored in the demo state</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Recent activity</span>
              <strong>{recentTransactions.length}</strong>
            </div>
            <div>
              <span>Export mode</span>
              <strong>JSON ready</strong>
            </div>
          </div>

          <div className="hero-visual-card hero-checklist">
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Role-aware flows ready</span>
            </div>
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Light and dark themes tuned</span>
            </div>
            <div className="hero-checklist__item">
              <span className="hero-checklist__dot" />
              <span>Reset and backup controls available</span>
            </div>
          </div>
        </div>
      </section>

      <section className="settings-grid">
        <article className="panel settings-card animate-rise" style={{ '--delay': '0ms' }}>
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

        <article className="panel settings-card animate-rise" style={{ '--delay': '80ms' }}>
          <Palette size={18} />
          <h3>Theme mode</h3>
          <p>Both light and dark modes use dedicated surface, border, and contrast tuning.</p>
          <div className="segmented-control">
            <button
              className={state.theme === 'light' ? 'is-active' : ''}
              type="button"
              onClick={() => dispatch({ type: 'SET_THEME', payload: 'light' })}
            >
              Light
            </button>
            <button
              className={state.theme === 'dark' ? 'is-active' : ''}
              type="button"
              onClick={() => dispatch({ type: 'SET_THEME', payload: 'dark' })}
            >
              Dark
            </button>
          </div>
        </article>

        <article className="panel settings-card animate-rise" style={{ '--delay': '160ms' }}>
          <Database size={18} />
          <h3>Persistence</h3>
          <p>
            Transaction edits, filters, role, budgets, and appearance are stored in local storage.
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

        <article className="panel settings-card animate-rise" style={{ '--delay': '240ms' }}>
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

        <article className="panel settings-card animate-rise" style={{ '--delay': '320ms' }}>
          <CircleOff size={18} />
          <h3>Reset demo state</h3>
          <p>Restore the original mock dataset after testing CRUD actions and filters.</p>
          <button
            className="ghost-button"
            type="button"
            onClick={handleResetDemoState}
          >
            Restore original data
          </button>
        </article>
      </section>

      <section className="panel checklist-panel animate-rise" style={{ '--delay': '120ms' }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Quick validation</p>
            <h3>Recent data snapshot</h3>
            <p className="panel-subtitle">
              A final glance at recent records and tracked balance before submission.
            </p>
          </div>
        </div>

        <div className="checklist-summary">
          <div className="settings-card__detail">
            <span>Tracked balance</span>
            <strong className="financial-number">{formatCurrency(trackedBalance)}</strong>
          </div>
          <div className="settings-card__detail">
            <span>Recent records shown</span>
            <strong>{recentTransactions.length}</strong>
          </div>
        </div>

        {recentTransactions.length ? (
          <div className="checklist-grid">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="checklist-item">
                <Sparkles size={14} />
                <span>{`${transaction.description} - ${formatCurrency(transaction.amount)}`}</span>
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
