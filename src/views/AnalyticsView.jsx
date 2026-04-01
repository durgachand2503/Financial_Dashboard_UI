import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartCard } from '../components/ChartCard'
import { EmptyState } from '../components/EmptyState'
import { useFinance } from '../context/useFinance'
import {
  formatCurrency,
  getCategoryBreakdown,
  getInsights,
  getMonthlySeries,
} from '../utils/finance'

const chartColors = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#94a3b8']

export function AnalyticsView() {
  const { state } = useFinance()
  const [trendRange, setTrendRange] = useState(12)

  const balanceTrend = useMemo(
    () => getMonthlySeries(state.transactions, trendRange),
    [state.transactions, trendRange],
  )
  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(state.transactions),
    [state.transactions],
  )
  const insights = useMemo(
    () => getInsights(state.transactions),
    [state.transactions],
  )
  const latestBalance = balanceTrend.at(-1)?.balance ?? 0
  const leadingCategory = categoryBreakdown[0]
  const peakNet = Math.max(...balanceTrend.map((entry) => Math.abs(entry.net)), 1)

  return (
    <div className="view-stack">
      <section className="section-banner hero-banner analytics-hero animate-rise">
        <div className="hero-banner__content">
          <p className="eyebrow">Analytics</p>
          <h3>Trend visibility designed for fast financial reading.</h3>
          <p>
            This section turns transaction data into time-based movement, category
            comparisons, and quick analytical snapshots.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Visible range</span>
              <strong>{trendRange} months</strong>
            </div>
            <div>
              <span>Top category</span>
              <strong>{leadingCategory?.name ?? 'No data yet'}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual analytics-hero__visual" aria-hidden="true">
          <div className="hero-visual-card hero-visual-card--main">
            <span>Closing balance</span>
            <strong className="financial-number">{formatCurrency(latestBalance)}</strong>
            <small>Latest point in the visible analytics range</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Largest expense</span>
              <strong className="financial-number">
                {leadingCategory ? formatCurrency(leadingCategory.value) : formatCurrency(0)}
              </strong>
            </div>
            <div>
              <span>Insight cards</span>
              <strong>{insights.length}</strong>
            </div>
          </div>

          {balanceTrend.length ? (
            <div className="hero-bars analytics-hero__bars">
              {balanceTrend.slice(-6).map((entry) => (
                <div key={entry.monthKey} className="hero-bars__item">
                  <span
                    className="hero-bars__bar"
                    style={{
                      height: `${Math.max(20, (Math.abs(entry.net) / peakNet) * 92)}px`,
                    }}
                  />
                  <small>{entry.label}</small>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="charts-grid charts-grid--feature">
        <ChartCard
          title="Balance trend"
          subtitle="A smooth balance line with gradient fill and zero reference."
          actions={
            <div className="pill-group">
              {[6, 12].map((range) => (
                <button
                  key={range}
                  className={`pill-button ${trendRange === range ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => setTrendRange(range)}
                >
                  {range}M
                </button>
              ))}
            </div>
          }
        >
          {balanceTrend.length ? (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={balanceTrend}>
                <defs>
                  <linearGradient id="balanceFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    borderRadius: 16,
                    border: '1px solid var(--border)',
                  }}
                  formatter={(value) => formatCurrency(value)}
                  labelFormatter={(value, payload) =>
                    payload?.[0]?.payload?.labelLong ?? value
                  }
                />
                <ReferenceLine y={0} stroke="var(--border)" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#6366f1"
                  fill="url(#balanceFill)"
                  strokeWidth={3}
                  isAnimationActive
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              title="No trend data"
              description="Balance trend appears when transaction history is available."
            />
          )}
        </ChartCard>

        <ChartCard
          title="Spending ranking"
          subtitle="Latest-month categories ranked by outgoing value."
        >
          {categoryBreakdown.length ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={categoryBreakdown} layout="vertical" margin={{ left: 12 }}>
                <CartesianGrid stroke="var(--border)" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    borderRadius: 16,
                    border: '1px solid var(--border)',
                  }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} isAnimationActive>
                  {categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={chartColors[index % chartColors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              title="No category activity"
              description="Spending category ranking appears once expense data exists."
            />
          )}
        </ChartCard>
      </section>

      <section className="insights-grid">
        {insights.length ? (
          insights.map((insight, index) => (
            <article
              key={insight.title}
              className={`panel insight-card animate-rise tone-${insight.tone}`}
              style={{ '--delay': `${index * 80}ms` }}
            >
              <p className="eyebrow">Analytics pulse</p>
              <h3>{insight.title}</h3>
              <strong>{insight.value}</strong>
              <p>{insight.description}</p>
            </article>
          ))
        ) : (
          <EmptyState
            title="No analytics insights"
            description="Add transactions to generate trend commentary and category signals."
          />
        )}
      </section>
    </div>
  )
}
