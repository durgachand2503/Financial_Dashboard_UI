const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
})

const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const compactCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
})

const categoryMeta = {
  Salary: { initials: 'SA', tone: 'primary' },
  Freelance: { initials: 'FR', tone: 'primary' },
  Investments: { initials: 'IN', tone: 'success' },
  Housing: { initials: 'HO', tone: 'neutral' },
  Food: { initials: 'FO', tone: 'warn' },
  Travel: { initials: 'TR', tone: 'primary' },
  Utilities: { initials: 'UT', tone: 'neutral' },
  Entertainment: { initials: 'EN', tone: 'accent' },
  Health: { initials: 'HE', tone: 'danger' },
  Transport: { initials: 'TP', tone: 'accent' },
  Other: { initials: 'OT', tone: 'neutral' },
}

const sortableColumns = {
  date: ['date-asc', 'date-desc', ''],
  amount: ['amount-asc', 'amount-desc', ''],
  name: ['name-asc', 'name-desc', ''],
  category: ['category-asc', 'category-desc', ''],
  status: ['status-asc', 'status-desc', ''],
}

function getMonthDate(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

function toMonthKey(date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  return `${year}-${month}`
}

function shiftMonth(date, offset) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1)
}

function getReferenceDate(transactions) {
  const latestMonthKey = getLatestMonthKey(transactions)
  return latestMonthKey ? getMonthDate(latestMonthKey) : new Date()
}

function getChange(currentValue, previousValue) {
  if (!previousValue) {
    return currentValue ? 100 : 0
  }

  return ((currentValue - previousValue) / Math.abs(previousValue)) * 100
}

export function formatCurrency(value) {
  return currencyFormatter.format(value)
}

export function formatCompactCurrency(value) {
  return compactCurrencyFormatter.format(value)
}

export function formatDate(value) {
  return dateFormatter.format(new Date(value))
}

export function formatPercent(value) {
  return `${percentFormatter.format(value)}%`
}

export function getLatestMonthKey(transactions) {
  if (!transactions.length) {
    return ''
  }

  return [...transactions]
    .map((transaction) => transaction.date.slice(0, 7))
    .sort()
    .at(-1)
}

export function getMonthlySeries(transactions, months = 6) {
  if (!months) {
    return []
  }

  const referenceDate = getReferenceDate(transactions)
  const rangeStart = shiftMonth(referenceDate, -(months - 1))
  const rangeStartKey = toMonthKey(rangeStart)
  const totalsByMonth = new Map()
  let balanceBeforeRange = 0

  for (const transaction of [...transactions].sort((left, right) =>
    left.date.localeCompare(right.date),
  )) {
    const monthKey = transaction.date.slice(0, 7)

    if (monthKey < rangeStartKey) {
      balanceBeforeRange += transaction.amount
      continue
    }

    if (!totalsByMonth.has(monthKey)) {
      totalsByMonth.set(monthKey, {
        income: 0,
        expenses: 0,
        net: 0,
      })
    }

    const monthEntry = totalsByMonth.get(monthKey)

    if (transaction.amount >= 0) {
      monthEntry.income += transaction.amount
    } else {
      monthEntry.expenses += Math.abs(transaction.amount)
    }

    monthEntry.net += transaction.amount
  }

  const filledSeries = []
  let runningBalance = balanceBeforeRange

  for (let index = 0; index < months; index += 1) {
    const date = shiftMonth(rangeStart, index)
    const monthKey = toMonthKey(date)
    const existingEntry = totalsByMonth.get(monthKey) ?? {
      income: 0,
      expenses: 0,
      net: 0,
    }

    runningBalance += existingEntry.net

    filledSeries.push({
      monthKey,
      label: monthFormatter.format(date),
      labelLong: monthYearFormatter.format(date),
      income: existingEntry.income,
      expenses: existingEntry.expenses,
      net: existingEntry.net,
      balance: runningBalance,
    })
  }

  return filledSeries
}

export function getTrackedBalance(transactions) {
  return transactions.reduce(
    (runningTotal, transaction) => runningTotal + transaction.amount,
    0,
  )
}

export function getSummaryCards(transactions) {
  const monthlySeries = getMonthlySeries(transactions, 2)
  const currentMonth = monthlySeries.at(-1) ?? {
    income: 0,
    expenses: 0,
    net: 0,
    label: 'Current',
    monthKey: '',
  }
  const previousMonth = monthlySeries.at(-2) ?? {
    income: 0,
    expenses: 0,
    net: 0,
    label: 'Previous',
    monthKey: '',
  }

  const currentMonthTransactions = transactions.filter(
    (transaction) => transaction.date.slice(0, 7) === currentMonth.monthKey,
  )
  const previousMonthTransactions = transactions.filter(
    (transaction) => transaction.date.slice(0, 7) === previousMonth.monthKey,
  )
  const currentActivity = currentMonthTransactions.reduce(
    (runningTotal, transaction) => runningTotal + Math.abs(transaction.amount),
    0,
  )
  const previousActivity = previousMonthTransactions.reduce(
    (runningTotal, transaction) => runningTotal + Math.abs(transaction.amount),
    0,
  )

  return [
    {
      key: 'activity',
      label: 'Activity volume',
      amount: currentActivity,
      change: getChange(currentActivity, previousActivity),
      helper: `${currentMonth.label} transaction flow`,
      accent: 'primary',
      tone: currentActivity >= previousActivity ? 'success' : 'warn',
    },
    {
      key: 'income',
      label: 'Income',
      amount: currentMonth.income,
      change: getChange(currentMonth.income, previousMonth.income),
      helper: `${currentMonth.label} inflow`,
      accent: 'success',
      tone: 'success',
    },
    {
      key: 'expenses',
      label: 'Expenses',
      amount: currentMonth.expenses,
      change: getChange(currentMonth.expenses, previousMonth.expenses),
      helper: `${currentMonth.label} outflow`,
      accent: 'danger',
      tone: currentMonth.expenses <= previousMonth.expenses ? 'success' : 'danger',
      reverseTrend: true,
    },
    {
      key: 'savings',
      label: 'Savings',
      amount: currentMonth.net,
      change: getChange(currentMonth.net, previousMonth.net),
      helper: `${currentMonth.label} net result`,
      accent: 'warn',
      tone: currentMonth.net >= previousMonth.net ? 'success' : 'danger',
    },
  ]
}

export function getCategoryBreakdown(transactions, limit = 5) {
  const latestMonthKey = getLatestMonthKey(transactions)
  const expenseTotals = new Map()

  for (const transaction of transactions) {
    if (
      transaction.type !== 'expense' ||
      transaction.date.slice(0, 7) !== latestMonthKey
    ) {
      continue
    }

    const amount = Math.abs(transaction.amount)
    expenseTotals.set(
      transaction.category,
      (expenseTotals.get(transaction.category) ?? 0) + amount,
    )
  }

  const sortedCategories = [...expenseTotals.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value)

  if (sortedCategories.length <= limit) {
    const total = sortedCategories.reduce(
      (runningTotal, category) => runningTotal + category.value,
      0,
    )

    return sortedCategories.map((category) => ({
      ...category,
      percentage: total ? (category.value / total) * 100 : 0,
    }))
  }

  const visible = sortedCategories.slice(0, limit - 1)
  const otherValue = sortedCategories
    .slice(limit - 1)
    .reduce((runningTotal, category) => runningTotal + category.value, 0)
  const finalCategories = [...visible, { name: 'Other', value: otherValue }]
  const total = finalCategories.reduce(
    (runningTotal, category) => runningTotal + category.value,
    0,
  )

  return finalCategories.map((category) => ({
    ...category,
    percentage: total ? (category.value / total) * 100 : 0,
  }))
}

export function getBudgetProgress(transactions, budgetGoals) {
  const latestMonthKey = getLatestMonthKey(transactions)
  const expenseTotals = new Map()

  for (const transaction of transactions) {
    if (
      transaction.type !== 'expense' ||
      transaction.date.slice(0, 7) !== latestMonthKey
    ) {
      continue
    }

    const amount = Math.abs(transaction.amount)
    expenseTotals.set(
      transaction.category,
      (expenseTotals.get(transaction.category) ?? 0) + amount,
    )
  }

  return budgetGoals.map((goal) => {
    const spent = expenseTotals.get(goal.category) ?? 0
    const progress = goal.budget ? Math.min((spent / goal.budget) * 100, 160) : 0
    const tone = progress > 85 ? 'danger' : progress > 60 ? 'warn' : 'success'

    return {
      ...goal,
      spent,
      progress,
      tone,
      remaining: goal.budget - spent,
    }
  })
}

export function getSavingsGoalProgress(savingsGoals) {
  return savingsGoals.map((goal) => ({
    ...goal,
    progress: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0,
    tone:
      goal.target && goal.current / goal.target >= 0.75
        ? 'success'
        : goal.target && goal.current / goal.target >= 0.4
          ? 'warn'
          : 'primary',
  }))
}

export function getInsights(transactions) {
  if (!transactions.length) {
    return []
  }

  const monthlySeries = getMonthlySeries(transactions, 2)
  const currentMonth = monthlySeries.at(-1) ?? {
    income: 0,
    expenses: 0,
    net: 0,
    labelLong: 'Current month',
  }
  const previousMonth = monthlySeries.at(-2) ?? {
    income: 0,
    expenses: 0,
    net: 0,
    labelLong: 'Previous month',
  }
  const categoryBreakdown = getCategoryBreakdown(transactions)
  const highestCategory = categoryBreakdown[0]
  const savingsRate = currentMonth.income
    ? (currentMonth.net / currentMonth.income) * 100
    : 0
  const monthOverMonth = getChange(currentMonth.net, previousMonth.net)

  return [
    {
      title: 'Highest spending category',
      value: highestCategory ? highestCategory.name : 'No expense data',
      description: highestCategory
        ? `${formatCurrency(highestCategory.value)} spent in ${currentMonth.labelLong}.`
        : 'Add expense transactions to unlock this insight.',
      tone: 'danger',
    },
    {
      title: 'Savings rate',
      value: formatPercent(savingsRate),
      description: `${formatCurrency(currentMonth.net)} saved from ${formatCurrency(
        currentMonth.income,
      )} income in ${currentMonth.labelLong}.`,
      tone: savingsRate >= 20 ? 'success' : savingsRate >= 8 ? 'warn' : 'danger',
    },
    {
      title: 'Month-over-month comparison',
      value: `${monthOverMonth >= 0 ? '+' : '-'}${formatPercent(
        Math.abs(monthOverMonth),
      )}`,
      description: `Net result versus ${previousMonth.labelLong}.`,
      tone: monthOverMonth >= 0 ? 'success' : 'danger',
    },
  ]
}

export function getRecentTransactions(transactions, limit = 6) {
  return [...transactions]
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, limit)
}

export function filterTransactions(transactions, filters) {
  const searchValue = filters.search.trim().toLowerCase()
  const visibleTransactions = [...transactions].filter((transaction) => {
    const matchesSearch =
      !searchValue ||
      [
        transaction.description,
        transaction.category,
        transaction.type,
        transaction.status,
        transaction.note,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchValue)
    const matchesCategory =
      filters.category === 'all' || transaction.category === filters.category
    const matchesType = filters.type === 'all' || transaction.type === filters.type
    const matchesStatus =
      filters.status === 'all' || transaction.status === filters.status

    return matchesSearch && matchesCategory && matchesType && matchesStatus
  })

  if (!filters.sortBy) {
    return visibleTransactions
  }

  const sortMap = {
    'date-asc': (left, right) => left.date.localeCompare(right.date),
    'date-desc': (left, right) => right.date.localeCompare(left.date),
    'amount-asc': (left, right) => left.amount - right.amount,
    'amount-desc': (left, right) => right.amount - left.amount,
    'name-asc': (left, right) =>
      left.description.localeCompare(right.description),
    'name-desc': (left, right) =>
      right.description.localeCompare(left.description),
    'category-asc': (left, right) => left.category.localeCompare(right.category),
    'category-desc': (left, right) => right.category.localeCompare(left.category),
    'status-asc': (left, right) => left.status.localeCompare(right.status),
    'status-desc': (left, right) => right.status.localeCompare(left.status),
  }

  const sorter = sortMap[filters.sortBy]
  return sorter ? visibleTransactions.sort(sorter) : visibleTransactions
}

export function getCategoryOptions(transactions) {
  return [...new Set(transactions.map((transaction) => transaction.category))].sort()
}

export function getCategoryMeta(category) {
  return categoryMeta[category] ?? {
    initials: category.slice(0, 2).toUpperCase(),
    tone: 'neutral',
  }
}

export function cycleSortBy(currentSortBy, columnKey) {
  const sequence = sortableColumns[columnKey]

  if (!sequence) {
    return currentSortBy
  }

  const currentIndex = sequence.indexOf(currentSortBy)
  return currentIndex === -1 ? sequence[0] : sequence[(currentIndex + 1) % sequence.length]
}

export function getExportPayload(state) {
  return {
    exportedAt: new Date().toISOString(),
    role: state.role,
    theme: state.theme,
    colorMode: state.colorMode,
    notificationsEnabled: state.notificationsEnabled,
    transactions: state.transactions,
    budgetGoals: state.budgetGoals,
    savingsGoals: state.savingsGoals,
  }
}

export function downloadTextFile(filename, contents, type) {
  const blob = new Blob([contents], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 0)
}

export function exportTransactionsAsJson(state) {
  downloadTextFile(
    'finance-dashboard-data.json',
    JSON.stringify(getExportPayload(state), null, 2),
    'application/json',
  )
}

export function exportTransactionsAsCsv(transactions) {
  const headers = ['date', 'description', 'category', 'type', 'status', 'amount', 'note']
  const rows = transactions.map((transaction) =>
    headers
      .map((header) => {
        const value = String(transaction[header] ?? '').replace(/"/g, '""')
        return `"${value}"`
      })
      .join(','),
  )

  downloadTextFile(
    'finance-dashboard-transactions.csv',
    [headers.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8',
  )
}
