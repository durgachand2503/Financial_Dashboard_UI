import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useCountUp } from '../hooks/useCountUp'
import { formatCurrency } from '../utils/finance'

export function SummaryCard({ icon, item, index = 0 }) {
  const IconComponent = icon
  const animatedValue = useCountUp(item.amount)
  const isImproving = item.reverseTrend ? item.change <= 0 : item.change >= 0
  const trendWidth = `${Math.min(Math.abs(item.change), 100)}%`

  return (
    <article
      className={`summary-card animate-rise accent-${item.accent}`}
      style={{ '--delay': `${index * 80}ms` }}
    >
      <div className="summary-card__top-border" />
      <div className="summary-card__header">
        <div>
          <p className="summary-card__label">{item.label}</p>
          <h3 className="financial-number">{formatCurrency(animatedValue)}</h3>
        </div>

        <span className={`summary-card__icon tone-${item.accent}`}>
          <IconComponent size={18} />
        </span>
      </div>

      <div className="summary-card__footer">
        <div className="summary-card__trend">
          <span
            className={`trend-chip ${isImproving ? 'trend-up' : 'trend-down'}`}
          >
            {isImproving ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(item.change).toFixed(1)}%
          </span>
          <small>vs previous period</small>
        </div>
        <p className="summary-card__helper">{item.helper}</p>
        <span className="summary-card__meter" aria-hidden="true">
          <span
            className={isImproving ? 'is-positive' : 'is-negative'}
            style={{ width: trendWidth }}
          />
        </span>
      </div>
    </article>
  )
}
