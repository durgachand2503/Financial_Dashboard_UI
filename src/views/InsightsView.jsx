import { useMemo } from 'react'
import { EmptyState } from '../components/EmptyState'
import { useFinance } from '../context/useFinance'
import {
  formatCurrency,
  getBudgetProgress,
  getInsights,
  getSavingsGoalProgress,
} from '../utils/finance'

export function InsightsView() {
  const { state, dispatch } = useFinance()

  const insightCards = useMemo(
    () => getInsights(state.transactions),
    [state.transactions],
  )
  const budgetProgress = useMemo(
    () => getBudgetProgress(state.transactions, state.budgetGoals),
    [state.budgetGoals, state.transactions],
  )
  const savingsGoals = useMemo(
    () => getSavingsGoalProgress(state.savingsGoals),
    [state.savingsGoals],
  )
  const atRiskCount = budgetProgress.filter((goal) => goal.progress > 85).length
  const strongestGoal = savingsGoals.reduce(
    (bestGoal, goal) =>
      !bestGoal || goal.progress > bestGoal.progress ? goal : bestGoal,
    null,
  )
  const averageGoalProgress = savingsGoals.length
    ? savingsGoals.reduce((runningTotal, goal) => runningTotal + goal.progress, 0) /
      savingsGoals.length
    : 0
  const highlightedBudgets = [...budgetProgress]
    .sort((left, right) => right.progress - left.progress)
    .slice(0, 3)

  return (
    <div className="view-stack">
      <section className="section-banner hero-banner insights-hero animate-rise">
        <div className="hero-banner__content">
          <p className="eyebrow">Insights & Budget</p>
          <h3>Financial signals that explain what is happening beneath the totals.</h3>
          <p>
            Every figure here is computed from the shared transaction state, so
            insights update immediately whenever Admin changes the dataset.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Tracked budgets</span>
              <strong>{budgetProgress.length}</strong>
            </div>
            <div>
              <span>Savings goals</span>
              <strong>{savingsGoals.length}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual insights-hero__visual" aria-hidden="true">
          <div className="hero-visual-card hero-visual-card--main">
            <span>At-risk categories</span>
            <strong>{atRiskCount}</strong>
            <small>Budgets above 85% of their current limit</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Strongest goal</span>
              <strong>{strongestGoal?.title ?? 'No goal data'}</strong>
            </div>
            <div>
              <span>Average progress</span>
              <strong>{Math.round(averageGoalProgress)}%</strong>
            </div>
          </div>

          <div className="hero-visual-card hero-mini-progress-list">
            {highlightedBudgets.length ? (
              highlightedBudgets.map((goal) => (
                <div key={goal.id} className="hero-mini-progress">
                  <div className="hero-mini-progress__header">
                    <span>{goal.category}</span>
                    <strong>{Math.round(goal.progress)}%</strong>
                  </div>
                  <span className="hero-mini-progress__track">
                    <span
                      className={`hero-mini-progress__bar tone-${goal.tone}`}
                      style={{ width: `${Math.min(goal.progress, 100)}%` }}
                    />
                  </span>
                </div>
              ))
            ) : (
              <div className="hero-mini-progress hero-mini-progress--empty">
                <span>No budget pressure yet</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="insights-grid">
        {insightCards.length ? (
          insightCards.map((insight, index) => (
            <article
              key={insight.title}
              className={`panel insight-card animate-rise tone-${insight.tone}`}
              style={{ '--delay': `${index * 90}ms` }}
            >
              <p className="eyebrow">Computed insight</p>
              <h3>{insight.title}</h3>
              <strong>{insight.value}</strong>
              <p>{insight.description}</p>
            </article>
          ))
        ) : (
          <EmptyState
            title="No insights available"
            description="Add transactions to generate budget and savings observations."
          />
        )}
      </section>

      <section className="panel animate-rise" style={{ '--delay': '120ms' }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Budget progress</p>
            <h3>Category pacing</h3>
            <p className="panel-subtitle">
              Progress bars shift tone as categories move from safe to at-risk.
            </p>
          </div>
        </div>

        {budgetProgress.length ? (
          <div className="budget-progress-list">
            {budgetProgress.map((goal) => (
              <article key={goal.id} className="budget-progress-item">
                <div className="budget-row__header">
                  <div>
                    <strong>{goal.category}</strong>
                    <small>
                      {formatCurrency(goal.spent)} of {formatCurrency(goal.budget)}
                    </small>
                  </div>
                  <span className={`pill tone-${goal.tone}`}>
                    {Math.round(goal.progress)}%
                  </span>
                </div>

                <div className="progress-track">
                  <span
                    className={`progress-bar tone-${goal.tone} is-animated`}
                    style={{ width: `${Math.min(goal.progress, 100)}%` }}
                  />
                </div>

                <div className="budget-row__footer">
                  <span>
                    {goal.remaining >= 0 ? 'Remaining budget' : 'Over budget'}
                  </span>
                  <strong>{formatCurrency(Math.abs(goal.remaining))}</strong>
                </div>

                {state.role === 'admin' ? (
                  <label className="budget-input">
                    Adjust budget
                    <input
                      type="number"
                      min="0"
                      value={goal.budget}
                      onChange={(event) =>
                        dispatch({
                          type: 'UPDATE_BUDGET',
                          payload: {
                            id: goal.id,
                            budget: Number(event.target.value),
                          },
                        })
                      }
                    />
                  </label>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No budget data"
            description="Budget pacing appears once categories and budgets are available."
          />
        )}
      </section>

      <section className="goal-grid">
        {savingsGoals.map((goal, index) => (
          <article
            key={goal.id}
            className="panel goal-card animate-rise"
            style={{ '--delay': `${160 + index * 70}ms` }}
          >
            <div className="budget-row__header">
              <div>
                <p className="eyebrow">Savings goal</p>
                <strong>{goal.title}</strong>
              </div>
              <span className={`pill tone-${goal.tone}`}>{Math.round(goal.progress)}%</span>
            </div>

            <p>
              {formatCurrency(goal.current)} saved of {formatCurrency(goal.target)}
            </p>

            <div className="progress-track">
              <span
                className={`progress-bar tone-${goal.tone} is-animated`}
                style={{ width: `${goal.progress}%` }}
              />
            </div>

            <small>Target date: {goal.due}</small>
          </article>
        ))}
      </section>
    </div>
  )
}
