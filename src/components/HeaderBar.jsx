import { useMemo } from 'react'
import { Activity, Eye, ShieldCheck } from 'lucide-react'
import { useFinance } from '../context/useFinance'

const latestActivityFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

export function HeaderBar({ title, subtitle }) {
  const { state } = useFinance()
  const RoleIcon = state.role === 'admin' ? ShieldCheck : Eye
  const roleLabel = state.role === 'admin' ? 'Admin workspace' : 'Viewer workspace'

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
          <p className="eyebrow">Financial Activity Dashboard</p>
          <h2>{title}</h2>
          <p className="topbar-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="topbar-side">
        <div className="topbar-status" aria-label="Workspace status">
          <span className="status-chip">
            <RoleIcon size={15} />
            <span>{roleLabel}</span>
          </span>
          <span className="status-chip status-chip--live">
            <Activity size={15} />
            <span>Latest activity {latestActivityLabel}</span>
          </span>
        </div>
      </div>
    </header>
  )
}
