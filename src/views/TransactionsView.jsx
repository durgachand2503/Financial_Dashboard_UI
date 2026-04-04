import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, LockKeyhole, Plus } from 'lucide-react'
import { EmptyState } from '../components/EmptyState'
import { FilterBar } from '../components/FilterBar'
import { InlineTransactionForm } from '../components/InlineTransactionForm'
import { TransactionsTable } from '../components/TransactionsTable'
import { useFinance } from '../context/useFinance'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import {
  cycleSortBy,
  exportTransactionsAsCsv,
  filterTransactions,
  formatCurrency,
  getCategoryOptions,
  getTrackedBalance,
} from '../utils/finance'

export function TransactionsView() {
  const { state, dispatch } = useFinance()
  const [searchInput, setSearchInput] = useState(state.filters.search)
  const [editorTransaction, setEditorTransaction] = useState(null)
  const [formMode, setFormMode] = useState('create')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const formSectionRef = useRef(null)
  const debouncedSearch = useDebouncedValue(searchInput, 300)

  useEffect(() => {
    dispatch({
      type: 'SET_FILTER_VALUE',
      payload: { key: 'search', value: debouncedSearch },
    })
  }, [debouncedSearch, dispatch])

  useEffect(() => {
    if (!isFormOpen) {
      return
    }

    const frameId = window.requestAnimationFrame(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [isFormOpen])

  const categories = useMemo(
    () => getCategoryOptions(state.transactions),
    [state.transactions],
  )

  const filteredTransactions = useMemo(
    () => filterTransactions(state.transactions, state.filters),
    [state.filters, state.transactions],
  )

  const pendingCount = filteredTransactions.filter(
    (transaction) => transaction.status === 'Pending',
  ).length
  const visibleCategoryCount = new Set(
    filteredTransactions.map((transaction) => transaction.category),
  ).size
  const expensesVisible = filteredTransactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((runningTotal, transaction) => runningTotal + Math.abs(transaction.amount), 0)
  const trackedBalance = useMemo(
    () => getTrackedBalance(state.transactions),
    [state.transactions],
  )

  function handleSaveTransaction(transaction) {
    dispatch({
      type: 'UPSERT_TRANSACTION',
      payload: transaction,
    })
    setIsFormOpen(false)
    setEditorTransaction(null)
    setFormMode('create')
  }

  function handleDeleteTransaction(transaction) {
    const shouldDelete = window.confirm(
      `Delete "${transaction.description}" from the transaction list?`,
    )

    if (!shouldDelete) {
      return
    }

    dispatch({
      type: 'DELETE_TRANSACTION',
      payload: transaction.id,
    })

    if (editorTransaction?.id === transaction.id) {
      setEditorTransaction(null)
      setIsFormOpen(false)
      setFormMode('create')
    }
  }

  function resetFilters() {
    setSearchInput('')
    dispatch({ type: 'RESET_FILTERS' })
  }

  return (
    <div className="view-stack">
      <section className="section-banner hero-banner transactions-hero animate-rise">
        <div className="hero-banner__content">
          <p className="eyebrow">Transactions manager</p>
          <h3>Search, sort, filter, and manage the transaction ledger.</h3>
          <p>
            Viewers can inspect every row, while Admin can add, edit, delete, and
            export transaction data directly from this screen.
          </p>

          <div className="hero-banner__meta">
            <div>
              <span>Workspace mode</span>
              <strong>{state.role === 'admin' ? 'Admin controls' : 'Viewer access'}</strong>
            </div>
            <div>
              <span>Visible records</span>
              <strong>{filteredTransactions.length}</strong>
            </div>
          </div>
        </div>

        <div className="hero-banner__visual transactions-hero__visual">
          <div className="hero-visual-card hero-visual-card--main">
            <span>Tracked balance</span>
            <strong className="financial-number">
              {formatCurrency(trackedBalance)}
            </strong>
            <small>All saved transactions combined into one running total</small>
          </div>

          <div className="hero-visual-card hero-visual-card--split">
            <div>
              <span>Pending</span>
              <strong>{pendingCount}</strong>
            </div>
            <div>
              <span>Categories</span>
              <strong>{visibleCategoryCount}</strong>
            </div>
          </div>

          {state.role === 'admin' ? (
            <div className="section-banner__actions transactions-hero__actions">
              <button
                className="ghost-button"
                type="button"
                onClick={() => exportTransactionsAsCsv(filteredTransactions)}
              >
                <Download size={16} />
                <span>Export CSV</span>
              </button>

              <button
                className="primary-button"
                type="button"
                aria-expanded={isFormOpen}
                aria-controls="transaction-editor"
                onClick={() => {
                  setFormMode('create')
                  setEditorTransaction(null)
                  setIsFormOpen(true)
                }}
              >
                <Plus size={16} />
                <span>Add Transaction</span>
              </button>
            </div>
          ) : (
            <div className="role-banner transactions-hero__status">
              <LockKeyhole size={16} />
              <span>Viewer mode is read-only.</span>
            </div>
          )}
        </div>
      </section>

      {state.role === 'admin' ? (
        <section
          id="transaction-editor"
          ref={formSectionRef}
          className={`inline-form-shell ${isFormOpen ? 'is-open' : ''}`}
        >
          {isFormOpen ? (
            <div className="panel inline-form-panel animate-rise">
              <InlineTransactionForm
                key={`${formMode}-${editorTransaction?.id ?? 'new'}`}
                mode={formMode}
                transaction={editorTransaction}
                onCancel={() => {
                  setIsFormOpen(false)
                  setEditorTransaction(null)
                  setFormMode('create')
                }}
                onSubmit={handleSaveTransaction}
              />
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="metrics-row">
        <article className="metric-card animate-rise" style={{ '--delay': '0ms' }}>
          <span>Visible transactions</span>
          <strong>{filteredTransactions.length}</strong>
        </article>
        <article className="metric-card animate-rise" style={{ '--delay': '80ms' }}>
          <span>Pending status</span>
          <strong>{pendingCount}</strong>
        </article>
        <article className="metric-card animate-rise" style={{ '--delay': '160ms' }}>
          <span>Visible expenses</span>
          <strong className="financial-number">{formatCurrency(expensesVisible)}</strong>
        </article>
      </section>

      <FilterBar
        categories={categories}
        searchValue={searchInput}
        activeCategory={state.filters.category}
        activeStatus={state.filters.status}
        activeType={state.filters.type}
        activeSortBy={state.filters.sortBy}
        onSearchChange={setSearchInput}
        onCategoryChange={(value) =>
          dispatch({
            type: 'SET_FILTER_VALUE',
            payload: { key: 'category', value },
          })
        }
        onStatusChange={(value) =>
          dispatch({
            type: 'SET_FILTER_VALUE',
            payload: { key: 'status', value },
          })
        }
        onTypeChange={(value) =>
          dispatch({
            type: 'SET_FILTER_VALUE',
            payload: { key: 'type', value },
          })
        }
        onSortChange={(value) =>
          dispatch({
            type: 'SET_FILTER_VALUE',
            payload: { key: 'sortBy', value },
          })
        }
        onReset={resetFilters}
        resultCount={filteredTransactions.length}
      />

      <section className="panel transactions-panel animate-rise" style={{ '--delay': '120ms' }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Ledger</p>
            <h3>All transactions</h3>
            <p className="panel-subtitle">
              Use the quick sort controls above or click table headers to refine the ledger view.
            </p>
          </div>
        </div>

        {filteredTransactions.length ? (
          <TransactionsTable
            transactions={filteredTransactions}
            role={state.role}
            currentSortBy={state.filters.sortBy}
            onRequestSort={(columnKey) =>
              dispatch({
                type: 'SET_FILTER_VALUE',
                payload: {
                  key: 'sortBy',
                  value: cycleSortBy(state.filters.sortBy, columnKey),
                },
              })
            }
            onEdit={(transaction) => {
              setEditorTransaction(transaction)
              setFormMode('edit')
              setIsFormOpen(true)
            }}
            onDelete={handleDeleteTransaction}
          />
        ) : (
          <EmptyState
            title="No results found"
            description="Try another search term or clear the category filter."
            action={
              <button className="ghost-button" type="button" onClick={resetFilters}>
                Reset filters
              </button>
            }
          />
        )}
      </section>
    </div>
  )
}
