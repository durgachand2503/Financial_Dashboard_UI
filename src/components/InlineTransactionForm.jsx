import { useState } from 'react'
import { formatCurrency } from '../utils/finance'

const incomeCategories = ['Salary', 'Freelance', 'Investments']
const expenseCategories = [
  'Housing',
  'Food',
  'Travel',
  'Utilities',
  'Entertainment',
  'Health',
  'Transport',
]

function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getCategoryOptions(type) {
  return type === 'income' ? incomeCategories : expenseCategories
}

const emptyTransaction = {
  description: '',
  amount: '',
  category: expenseCategories[0],
  type: 'expense',
  status: 'Completed',
  date: getTodayDateString(),
  note: '',
}

function createInitialState(transaction) {
  if (!transaction) {
    return emptyTransaction
  }

  const categoryOptions = getCategoryOptions(transaction.type)

  return {
    ...transaction,
    category: categoryOptions.includes(transaction.category)
      ? transaction.category
      : categoryOptions[0],
    amount: Math.abs(transaction.amount),
  }
}

function validateTransaction(formState) {
  const errors = {}

  if (!formState.description.trim()) {
    errors.description = 'Name is required.'
  }

  if (!formState.amount || Number(formState.amount) <= 0) {
    errors.amount = 'Amount must be greater than zero.'
  }

  if (!formState.category) {
    errors.category = 'Category is required.'
  }

  if (!formState.date) {
    errors.date = 'Date is required.'
  }

  return errors
}

export function InlineTransactionForm({ mode, transaction, onCancel, onSubmit }) {
  const [formState, setFormState] = useState(() => createInitialState(transaction))
  const [errors, setErrors] = useState({})
  const categoryOptions = getCategoryOptions(formState.type)
  const previewAmount = formState.amount
    ? formState.type === 'expense'
      ? -Math.abs(Number(formState.amount))
      : Math.abs(Number(formState.amount))
    : 0

  function updateField(key, value) {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }))

    setErrors((currentErrors) => {
      if (!currentErrors[key]) {
        return currentErrors
      }

      const nextErrors = { ...currentErrors }
      delete nextErrors[key]
      return nextErrors
    })
  }

  function updateType(nextType) {
    const nextCategories = getCategoryOptions(nextType)

    setFormState((currentState) => ({
      ...currentState,
      type: nextType,
      category: nextCategories.includes(currentState.category)
        ? currentState.category
        : nextCategories[0],
    }))

    setErrors((currentErrors) => {
      if (!currentErrors.category) {
        return currentErrors
      }

      const nextErrors = { ...currentErrors }
      delete nextErrors.category
      return nextErrors
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validateTransaction(formState)

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }

    onSubmit({
      ...formState,
      id: transaction?.id ?? window.crypto.randomUUID(),
      amount:
        formState.type === 'expense'
          ? -Math.abs(Number(formState.amount))
          : Math.abs(Number(formState.amount)),
    })
  }

  return (
    <form className="inline-transaction-form" onSubmit={handleSubmit}>
      <div className="inline-transaction-form__header">
        <div>
          <p className="eyebrow">Admin editor</p>
          <h3>{mode === 'edit' ? 'Edit transaction' : 'Add transaction'}</h3>
        </div>
        <p className="panel-subtitle">
          Changes update the charts, insights, filters, and local storage immediately.
        </p>
      </div>

      <div className="inline-transaction-form__summary" aria-live="polite">
        <article
          className={`inline-transaction-form__summary-card ${
            formState.type === 'income' ? 'is-income' : 'is-expense'
          }`}
        >
          <span>Live amount preview</span>
          <strong className="financial-number">{formatCurrency(previewAmount)}</strong>
          <small>
            {formState.status} | {formState.category}
          </small>
        </article>

        <article className="inline-transaction-form__summary-card">
          <span>Entry details</span>
          <strong>{formState.date || 'Select a date'}</strong>
          <small>{mode === 'edit' ? 'Editing existing transaction' : 'Creating a new record'}</small>
        </article>
      </div>

      <div className="inline-transaction-form__grid">
        <label className={errors.description ? 'is-invalid' : ''}>
          Name
          <input
            autoFocus
            type="text"
            value={formState.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="e.g. Grocery run"
          />
          {errors.description ? <small>{errors.description}</small> : null}
        </label>

        <label className={errors.amount ? 'is-invalid' : ''}>
          Amount
          <input
            type="number"
            min="0"
            step="0.01"
            value={formState.amount}
            onChange={(event) => updateField('amount', event.target.value)}
            placeholder="0.00"
          />
          {errors.amount ? <small>{errors.amount}</small> : null}
        </label>

        <label className={errors.category ? 'is-invalid' : ''}>
          Category
          <select
            value={formState.category}
            onChange={(event) => updateField('category', event.target.value)}
          >
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category ? <small>{errors.category}</small> : null}
        </label>

        <label>
          Type
          <select
            value={formState.type}
            onChange={(event) => updateType(event.target.value)}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>

        <label>
          Status
          <select
            value={formState.status}
            onChange={(event) => updateField('status', event.target.value)}
          >
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
        </label>

        <label className={errors.date ? 'is-invalid' : ''}>
          Date
          <input
            type="date"
            value={formState.date}
            onChange={(event) => updateField('date', event.target.value)}
          />
          {errors.date ? <small>{errors.date}</small> : null}
        </label>

        <label className="full-width">
          Notes
          <textarea
            rows="3"
            value={formState.note}
            onChange={(event) => updateField('note', event.target.value)}
            placeholder="Optional context for this transaction"
          />
        </label>
      </div>

      <div className="inline-transaction-form__actions">
        <button className="ghost-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary-button" type="submit">
          {mode === 'edit' ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  )
}
