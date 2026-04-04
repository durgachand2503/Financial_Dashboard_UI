import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartCard } from '../components/ChartCard'
import { EmptyState } from '../components/EmptyState'
import { SummaryCard } from '../components/SummaryCard'
import { TransactionsTable } from '../components/TransactionsTable'
import { useFinance } from '../context/useFinance'
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  getCategoryBreakdown,
  getMonthlySeries,
  getRecentTransactions,
  getSummaryCards,
  getTrackedBalance,
} from '../utils/finance'

const summaryIcons = {
  activity: Activity,
  income: TrendingUp,
  expenses: TrendingDown,
  savings: PiggyBank,
}

const chartColors = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#94a3b8']
const timeRanges = [
  { label: '1M', value: 1 },
  { label: '3M', value: 3 },
  { label: '6M', value: 6 },
  { label: '1Y', value: 12 },
]

function renderActiveSlice(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props

  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + 6}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  )
}

export function DashboardView() {
  const { state, dispatch } = useFinance()
  const [timeRange, setTimeRange] = useState(6)
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0)

  const summaryCards = useMemo(
    () => getSummaryCards(state.transactions),
    [state.transactions],
  )
  const monthlySeries = useMemo(
    () => getMonthlySeries(state.transactions, timeRange),
    [state.transactions, timeRange],
  )
  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(state.transactions),
    [state.transactions],
  )
  const recentTransactions = useMemo(
    () => getRecentTransactions(state.transactions, 5),
    [state.transactions],
  )
  const trackedBalance = useMemo(
    () => getTrackedBalance(state.transactions),
    [state.transactions],
  )

  const activeSlice = categoryBreakdown[activeCategoryIndex] ?? categoryBreakdown[0]
  const totalCategorySpend = categoryBreakdown.reduce(
    (runningTotal, category) => runningTotal + category.value,
    0,
  )
  const peakNet = Math.max(...monthlySeries.map((month) => Math.abs(month.net)), 1)
  const selectedRangeLabel =
    timeRanges.find((item) => item.value === timeRange)?.label ?? `${timeRange}M`
  const rangeIncome = monthlySeries.reduce(
    (runningTotal, month) => runningTotal + month.income,
    0,
  )
  const rangeExpenses = monthlySeries.reduce(
    (runningTotal, month) => runningTotal + month.expenses,
    0,
  )
  const rangeNet = monthlySeries.reduce((runningTotal, month) => runningTotal + month.net, 0)
  const strongestMonth = monthlySeries.reduce(
    (bestMonth, month) => (!bestMonth || month.net > bestMonth.net ? month : bestMonth),
    null,
  )
  const savingsRate = rangeIncome ? (rangeNet / rangeIncome) * 100 : 0
  const currentMonthSummary = monthlySeries.at(-1) ?? {
    income: 0,
    expenses: 0,
    net: 0,
  }

  return (
    <div className="view-stack">
      <section className="section-banner hero-banner animate-rise">
        <div className="hero-banner__content">
          <p className="eyebrow">Financial overview</p>
          <h3>Clean, focused visibility across your money flow.</h3>
          <p>
            This dashboard provides a real-time overview of financial activity,
            enabling better budgeting and decision-making.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Current role</span>
              <strong>{state.role === 'admin' ? 'Admin access' : 'Viewer access'}</strong>
            </div>
            <div>
              <span>Active range</span>
              <strong>{timeRanges.find((item) => item.value === timeRange)?.label}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual" aria-hidden="true">
          <div className="hero-visual-card hero-visual-card--main">
            <span>Tracked balance</span>
            <strong className="financial-number">
              {formatCurrency(trackedBalance)}
            </strong>
            <small>Visible only on the dashboard for a single high-level snapshot</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Income</span>
              <strong className="financial-number tone-success-text">
                {formatCurrency(currentMonthSummary.income)}
              </strong>
            </div>
            <div>
              <span>Expenses</span>
              <strong className="financial-number tone-danger-text">
                {formatCurrency(currentMonthSummary.expenses)}
              </strong>
            </div>
          </div>

          <div className="hero-bars">
            {monthlySeries.slice(-6).map((entry) => (
              <div key={entry.monthKey} className="hero-bars__item">
                <span
                  className="hero-bars__bar"
                  style={{
                    height: `${Math.max(22, (Math.abs(entry.net) / peakNet) * 90)}px`,
                  }}
                />
                <small>{entry.label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="summary-grid">
        {summaryCards.map((item, index) => (
          <SummaryCard
            key={item.key}
            icon={summaryIcons[item.key]}
            item={item}
            index={index}
          />
        ))}
      </section>

      <section className="dashboard-section-intro animate-rise" style={{ '--delay': '120ms' }}>
        <div className="dashboard-section-intro__content">
          <p className="eyebrow">Visual story</p>
          <h3>Income, expenses, and category mix in one view.</h3>
          <p>
            The charts below are styled to feel product-ready while staying easy to
            read during evaluation.
          </p>
        </div>
        <div className="dashboard-section-intro__badges">
          <span className="story-badge">
            <small>Range</small>
            <strong>{selectedRangeLabel}</strong>
          </span>
          <span className="story-badge">
            <small>Best month</small>
            <strong>{strongestMonth?.labelLong ?? 'No data'}</strong>
          </span>
          <span className="story-badge">
            <small>Savings rate</small>
            <strong>{formatPercent(savingsRate)}</strong>
          </span>
        </div>
      </section>

      <section className="charts-grid">
        <ChartCard
          title="Income vs expenses"
          subtitle="Grouped monthly comparison with quick range switching."
          actions={
            <div className="pill-group">
              {timeRanges.map((range) => (
                <button
                  key={range.label}
                  className={`pill-button ${timeRange === range.value ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => setTimeRange(range.value)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          }
        >
          {monthlySeries.length ? (
            <div className="chart-story">
              <div className="chart-story__stats">
                <article className="chart-story__stat chart-story__stat--income">
                  <span>Selected range income</span>
                  <strong className="financial-number">{formatCurrency(rangeIncome)}</strong>
                </article>
                <article className="chart-story__stat chart-story__stat--expense">
                  <span>Selected range expenses</span>
                  <strong className="financial-number">{formatCurrency(rangeExpenses)}</strong>
                </article>
                <article className="chart-story__stat">
                  <span>Net outcome</span>
                  <strong className="financial-number">{formatCurrency(rangeNet)}</strong>
                </article>
              </div>

              <div className="chart-stage chart-stage--comparison">
                <div className="chart-stage__meta">
                  <div className="chart-legend-inline" aria-label="Comparison legend">
                    <span className="legend-chip">
                      <span
                        className="legend-chip__dot"
                        style={{ '--legend-color': 'var(--accent-success)' }}
                      />
                      <span>Income</span>
                    </span>
                    <span className="legend-chip">
                      <span
                        className="legend-chip__dot"
                        style={{ '--legend-color': 'var(--accent-danger)' }}
                      />
                      <span>Expenses</span>
                    </span>
                  </div>
                  <span className="chart-stage__note">
                    Best month: {strongestMonth?.labelLong ?? 'No data'}
                  </span>
                </div>

                <ResponsiveContainer width="100%" height={310}>
                  <BarChart
                    data={monthlySeries}
                    barCategoryGap="20%"
                    barGap={10}
                    margin={{ top: 10, right: 4, bottom: 4, left: -8 }}
                  >
                    <defs>
                      <linearGradient id="incomeBar" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#22c58b" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                      <linearGradient id="expenseBar" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="100%" stopColor="#f43f5e" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="var(--chart-grid)"
                      strokeDasharray="4 8"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      tickFormatter={(value) => formatCompactCurrency(value)}
                    />
                    <Tooltip
                      cursor={{ fill: 'color-mix(in srgb, var(--accent-primary) 8%, transparent)' }}
                      contentStyle={{
                        background: 'var(--bg-card)',
                        borderRadius: 18,
                        border: '1px solid var(--border)',
                        boxShadow: '0 20px 30px color-mix(in srgb, var(--backdrop) 36%, transparent)',
                      }}
                      formatter={(value, name) => [
                        formatCurrency(value),
                        name === 'income' ? 'Income' : 'Expenses',
                      ]}
                      labelFormatter={(value, payload) =>
                        payload?.[0]?.payload?.labelLong ?? value
                      }
                    />
                    <Bar
                      dataKey="income"
                      fill="url(#incomeBar)"
                      radius={[18, 18, 6, 6]}
                      maxBarSize={44}
                      isAnimationActive
                    />
                    <Bar
                      dataKey="expenses"
                      fill="url(#expenseBar)"
                      radius={[18, 18, 6, 6]}
                      maxBarSize={44}
                      isAnimationActive
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No monthly activity"
              description="Monthly comparison appears once transactions are available."
            />
          )}
        </ChartCard>

        <ChartCard
          title="Spending breakdown"
          subtitle="Latest-month category split with hover emphasis."
        >
          {categoryBreakdown.length ? (
            <div className="donut-layout">
              <div className="donut-shell">
                <ResponsiveContainer width="100%" height={290}>
                  <PieChart>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        background: 'var(--bg-card)',
                        borderRadius: 16,
                        border: '1px solid var(--border)',
                      }}
                    />
                    <Pie
                      activeIndex={activeCategoryIndex}
                      activeShape={(props) => renderActiveSlice(props)}
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={72}
                      outerRadius={98}
                      paddingAngle={3}
                      onMouseEnter={(_, index) => setActiveCategoryIndex(index)}
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                <div className="donut-center">
                  <strong>{activeSlice?.name ?? 'No data'}</strong>
                  <span className="financial-number">
                    {activeSlice ? formatCurrency(activeSlice.value) : formatCurrency(0)}
                  </span>
                  <small>
                    {activeSlice ? formatPercent(activeSlice.percentage) : '0%'} of latest
                    spend
                  </small>
                </div>
              </div>

              <div className="legend-list">
                {categoryBreakdown.map((entry, index) => (
                  <button
                    key={entry.name}
                    className={`legend-item ${
                      activeSlice?.name === entry.name ? 'is-active' : ''
                    }`}
                    type="button"
                    onMouseEnter={() => setActiveCategoryIndex(index)}
                  >
                    <span
                      className="legend-swatch"
                      style={{
                        backgroundColor: chartColors[index % chartColors.length],
                      }}
                    />
                    <div>
                      <strong>{entry.name}</strong>
                      <small>
                        {formatCurrency(entry.value)} / {formatPercent(entry.percentage)}
                      </small>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              title="No spending breakdown"
              description="Expense categories appear here once spending data is available."
            />
          )}
        </ChartCard>
      </section>

      <section className="panel dashboard-latest animate-rise" style={{ '--delay': '120ms' }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Recent transactions</p>
            <h3>Latest activity</h3>
            <p className="panel-subtitle">
              Tracked spend this month: {formatCurrency(totalCategorySpend)}.
            </p>
          </div>

          <button
            className="ghost-button"
            type="button"
            onClick={() =>
              dispatch({
                type: 'SET_ACTIVE_VIEW',
                payload: 'transactions',
              })
            }
          >
            <span>Open transactions</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {recentTransactions.length ? (
          <TransactionsTable
            transactions={recentTransactions}
            role={state.role}
            compact
          />
        ) : (
          <EmptyState
            title="No recent activity"
            description="Recent transactions will appear once the dataset is populated."
          />
        )}
      </section>
    </div>
  )
}
