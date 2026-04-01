import { useMemo } from 'react'
import { Activity, Bell, MoonStar, ShieldCheck, Sparkles, SunMedium } from 'lucide-react'
import { useFinance } from '../context/useFinance'
import { formatCompactCurrency } from '../utils/finance'

const latestActivityFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

export function HeaderBar({ title, subtitle }) {
  const { state, dispatch } = useFinance()
  const nextThemeLabel =
    state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  const trackedBalance = useMemo(
    () =>
      state.transactions.reduce(
        (runningTotal, transaction) => runningTotal + transaction.amount,
        0,
      ),
    [state.transactions],
  )
  
  const latestActivityLabel = useMemo(() => {
    if (!state.transactions.length) {
      return 'No activity yet'
    }

    const latestTransaction = [...state.transactions].sort((left, right) =>
      right.date.localeCompare(left.date),
    )[0]

    return latestActivityFormatter.format(new Date(latestTransaction.date))
  }, [state.transactions])

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <div className="topbar-heading__copy">
          <p className="eyebrow">Financial Activity Dashboard </p>
          <h2>{title}</h2>
          <p className="topbar-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="topbar-side">
        <div className="topbar-kpi">
          <span>Tracked balance</span>
          <strong className="financial-number">{formatCompactCurrency(trackedBalance)}</strong>
          <small>Latest activity {latestActivityLabel}</small>
        </div>

        <div className="topbar-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={nextThemeLabel}
            aria-pressed={state.theme === 'light'}
            title={nextThemeLabel}
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          >
            {state.theme === 'dark' ? <SunMedium size={18} /> : <MoonStar size={18} />}
          </button>

          <button className="icon-button" type="button" aria-label="Notifications">
            <Bell size={18} />
          </button>

          <button className="avatar-button" type="button" aria-label="User profile">
            <span>FT</span>
          </button>
        </div>
      </div>
    </header>
  )
}
