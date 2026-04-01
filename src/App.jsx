import { Suspense, lazy } from 'react'
import {
  ChartColumnBig,
  LayoutDashboard,
  Lightbulb,
  Settings2,
  WalletCards,
} from 'lucide-react'
import './App.css'
import { HeaderBar } from './components/HeaderBar'
import { MobileNav } from './components/MobileNav'
import { Sidebar } from './components/Sidebar'
import { useFinance } from './context/useFinance'

const DashboardView = lazy(() =>
  import('./views/DashboardView').then((module) => ({
    default: module.DashboardView,
  })),
)

const TransactionsView = lazy(() =>
  import('./views/TransactionsView').then((module) => ({
    default: module.TransactionsView,
  })),
)

const AnalyticsView = lazy(() =>
  import('./views/AnalyticsView').then((module) => ({
    default: module.AnalyticsView,
  })),
)

const InsightsView = lazy(() =>
  import('./views/InsightsView').then((module) => ({
    default: module.InsightsView,
  })),
)

const SettingsView = lazy(() =>
  import('./views/SettingsView').then((module) => ({
    default: module.SettingsView,
  })),
)

function App() {
  const { state, dispatch } = useFinance()

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      shortLabel: 'Home',
      description: 'Overview and summary',
      icon: LayoutDashboard,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      shortLabel: 'Ledger',
      description: 'Search and filters',
      icon: WalletCards,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      shortLabel: 'Charts',
      description: 'Trend and charts',
      icon: ChartColumnBig,
    },
    {
      id: 'insights',
      label: 'Insights',
      shortLabel: 'Insights',
      description: 'Budget and observations',
      icon: Lightbulb,
    },
    {
      id: 'settings',
      label: 'Settings',
      shortLabel: 'Settings',
      description: 'Theme and reset',
      icon: Settings2,
    },
  ]

  const viewMap = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Track balances, compare income vs expenses, and review your latest transactions.',
      component: <DashboardView />,
    },
    transactions: {
      title: 'Transactions',
      subtitle: 'Search, sort, filter, and manage transaction activity with role-aware controls.',
      component: <TransactionsView />,
    },
    analytics: {
      title: 'Analytics',
      subtitle: 'Explore monthly movement, balance trends, and chart-based financial patterns.',
      component: <AnalyticsView />,
    },
    insights: {
      title: 'Insights',
      subtitle: 'Understand top spending, savings efficiency, and budget pacing at a glance.',
      component: <InsightsView />,
    },
    settings: {
      title: 'Settings',
      subtitle: 'Adjust appearance, review persistence behavior, and reset the demo when needed.',
      component: <SettingsView />,
    },
  }

  const currentView = viewMap[state.activeView] ?? viewMap.dashboard

  function selectView(viewId) {
    dispatch({
      type: 'SET_ACTIVE_VIEW',
      payload: viewId,
    })
  }

  return (
    <div className="app-shell">
      <Sidebar
        items={navItems}
        activeView={state.activeView}
        onSelectView={selectView}
      />

      <main className="app-main">
        <div className="app-main__inner">
          <HeaderBar title={currentView.title} subtitle={currentView.subtitle} />

          <Suspense
            fallback={
              <section className="panel loading-state animate-fade">
                <p className="eyebrow">Loading workspace</p>
                <h3>Preparing the selected dashboard section.</h3>
                <p>Pulling charts, transactions, and settings into place.</p>
                <div className="loading-state__bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </section>
            }
          >
            <div key={state.activeView} className="view-stage animate-rise">
              {currentView.component}
            </div>
          </Suspense>
        </div>
      </main>

      <MobileNav
        items={navItems}
        activeView={state.activeView}
        onSelectView={selectView}
      />
    </div>
  )
}

export default App
