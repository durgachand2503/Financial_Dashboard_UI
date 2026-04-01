import { ChevronDown, ChevronUp, PencilLine, Trash2 } from 'lucide-react'
import {
  formatCurrency,
  formatDate,
  getCategoryMeta,
} from '../utils/finance'

function SortIndicator({ currentSortBy, baseKey }) {
  if (currentSortBy === `${baseKey}-asc`) {
    return <ChevronUp size={14} />
  }

  if (currentSortBy === `${baseKey}-desc`) {
    return <ChevronDown size={14} />
  }

  return null
}

function getAriaSort(currentSortBy, baseKey) {
  if (currentSortBy === `${baseKey}-asc`) {
    return 'ascending'
  }

  if (currentSortBy === `${baseKey}-desc`) {
    return 'descending'
  }

  return 'none'
}

export function TransactionsTable({
  transactions,
  role,
  onEdit = () => {},
  onDelete = () => {},
  onRequestSort = () => {},
  currentSortBy = '',
  compact = false,
}) {
  return (
    <div className="table-shell">
      <table className={`transactions-table ${compact ? 'is-compact' : ''}`}>
        <thead>
          <tr>
            <th aria-sort={compact ? undefined : getAriaSort(currentSortBy, 'name')}>
              {compact ? (
                'Transaction'
              ) : (
                <button
                  className="sort-header"
                  type="button"
                  onClick={() => onRequestSort('name')}
                >
                  <span>Transaction</span>
                  <SortIndicator currentSortBy={currentSortBy} baseKey="name" />
                </button>
              )}
            </th>
            <th aria-sort={compact ? undefined : getAriaSort(currentSortBy, 'date')}>
              {compact ? (
                'Date'
              ) : (
                <button
                  className="sort-header"
                  type="button"
                  onClick={() => onRequestSort('date')}
                >
                  <span>Date</span>
                  <SortIndicator currentSortBy={currentSortBy} baseKey="date" />
                </button>
              )}
            </th>
            <th aria-sort={compact ? undefined : getAriaSort(currentSortBy, 'category')}>
              {compact ? (
                'Category'
              ) : (
                <button
                  className="sort-header"
                  type="button"
                  onClick={() => onRequestSort('category')}
                >
                  <span>Category</span>
                  <SortIndicator currentSortBy={currentSortBy} baseKey="category" />
                </button>
              )}
            </th>
            <th aria-sort={compact ? undefined : getAriaSort(currentSortBy, 'status')}>
              {compact ? (
                'Status'
              ) : (
                <button
                  className="sort-header"
                  type="button"
                  onClick={() => onRequestSort('status')}
                >
                  <span>Status</span>
                  <SortIndicator currentSortBy={currentSortBy} baseKey="status" />
                </button>
              )}
            </th>
            <th aria-sort={compact ? undefined : getAriaSort(currentSortBy, 'amount')}>
              {compact ? (
                'Amount'
              ) : (
                <button
                  className="sort-header"
                  type="button"
                  onClick={() => onRequestSort('amount')}
                >
                  <span>Amount</span>
                  <SortIndicator currentSortBy={currentSortBy} baseKey="amount" />
                </button>
              )}
            </th>
            {role === 'admin' && !compact ? <th className="actions-column">Actions</th> : null}
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => {
            const category = getCategoryMeta(transaction.category)

            return (
              <tr key={transaction.id}>
                <td data-label="Transaction">
                  <div className="transaction-primary">
                    <span className={`transaction-avatar tone-${category.tone}`}>
                      {category.initials}
                    </span>
                    <div className="transaction-name">
                      <strong>{transaction.description}</strong>
                      <small>{transaction.type}</small>
                      {transaction.note ? <p>{transaction.note}</p> : null}
                    </div>
                  </div>
                </td>

                <td data-label="Date">{formatDate(transaction.date)}</td>

                <td data-label="Category">
                  <span className={`category-badge tone-${category.tone}`}>
                    {transaction.category}
                  </span>
                </td>

                <td data-label="Status">
                  <span
                    className={`pill ${
                      transaction.status === 'Completed'
                        ? 'tone-success'
                        : 'tone-warn'
                    }`}
                  >
                    {transaction.status}
                  </span>
                </td>

                <td
                  data-label="Amount"
                  className={`transaction-amount ${
                    transaction.amount >= 0 ? 'amount-positive' : 'amount-negative'
                  }`}
                >
                  <span className="financial-number">
                    {formatCurrency(transaction.amount)}
                  </span>
                </td>

                {role === 'admin' && !compact ? (
                  <td data-label="Actions" className="actions-column">
                    <div className="table-actions">
                      <button
                        className="table-action-button table-action-button--edit"
                        type="button"
                        aria-label={`Edit ${transaction.description}`}
                        data-tooltip="Edit"
                        onClick={() => onEdit(transaction)}
                      >
                        <PencilLine size={14} />
                        <span className="sr-only">Edit</span>
                      </button>
                      <button
                        className="table-action-button table-action-button--danger"
                        type="button"
                        aria-label={`Delete ${transaction.description}`}
                        data-tooltip="Delete"
                        onClick={() => onDelete(transaction)}
                      >
                        <Trash2 size={14} />
                        <span className="sr-only">Delete</span>
                      </button>
                    </div>
                  </td>
                ) : null}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
