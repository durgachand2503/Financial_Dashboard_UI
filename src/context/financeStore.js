import { createContext } from 'react'
import {
  initialBudgetGoals,
  initialSavingsGoals,
  initialTransactions,
} from '../data/mockData'
import {
  defaultColorMode,
  defaultThemeId,
  resolveStoredTheme,
} from '../utils/themes'

export const FinanceContext = createContext(null)
const storageKey = 'financial-activity-dashboard-state'

const defaultState = {
  activeView: 'dashboard',
  role: 'admin',
  theme: defaultThemeId,
  colorMode: defaultColorMode,
  notificationsEnabled: true,
  filters: {
    search: '',
    category: 'all',
    type: 'all',
    status: 'all',
    sortBy: 'date-desc',
  },
  transactions: initialTransactions,
  budgetGoals: initialBudgetGoals,
  savingsGoals: initialSavingsGoals,
}

export function loadInitialState() {
  const fallback = structuredClone(defaultState)

  try {
    const storedValue = window.localStorage.getItem(storageKey)

    if (!storedValue) {
      return fallback
    }

    const parsed = JSON.parse(storedValue)
    const { balancePin: _legacyBalancePin, ...storedState } = parsed
    const resolvedTheme = resolveStoredTheme(parsed.theme, parsed.colorMode)

    return {
      ...fallback,
      ...storedState,
      theme: resolvedTheme.themeId,
      colorMode: resolvedTheme.colorMode,
      notificationsEnabled:
        typeof parsed.notificationsEnabled === 'boolean'
          ? parsed.notificationsEnabled
          : fallback.notificationsEnabled,
      filters: {
        ...fallback.filters,
        ...parsed.filters,
      },
    }
  } catch {
    return fallback
  }
}

function upsertById(items, nextItem) {
  const existingIndex = items.findIndex((item) => item.id === nextItem.id)

  if (existingIndex === -1) {
    return [...items, nextItem]
  }

  return items.map((item) => (item.id === nextItem.id ? nextItem : item))
}

export function financeReducer(state, action) {
  switch (action.type) {
    case 'SET_ACTIVE_VIEW':
      return {
        ...state,
        activeView: action.payload,
      }

    case 'SET_ROLE':
      return {
        ...state,
        role: action.payload,
      }

    case 'TOGGLE_COLOR_MODE':
      return {
        ...state,
        colorMode: state.colorMode === 'dark' ? 'light' : 'dark',
      }

    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload,
      }

    case 'SET_NOTIFICATIONS_ENABLED':
      return {
        ...state,
        notificationsEnabled: Boolean(action.payload),
      }

    case 'SET_FILTER_VALUE':
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.key]: action.payload.value,
        },
      }

    case 'RESET_FILTERS':
      return {
        ...state,
        filters: {
          ...defaultState.filters,
        },
      }

    case 'UPSERT_TRANSACTION':
      return {
        ...state,
        transactions: upsertById(state.transactions, action.payload),
      }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(
          (transaction) => transaction.id !== action.payload,
        ),
      }

    case 'UPDATE_BUDGET':
      return {
        ...state,
        budgetGoals: state.budgetGoals.map((goal) =>
          goal.id === action.payload.id
            ? {
                ...goal,
                budget: action.payload.budget,
              }
            : goal,
        ),
      }

    case 'RESET_DEMO_DATA':
      return {
        ...state,
        filters: structuredClone(defaultState.filters),
        transactions: structuredClone(initialTransactions),
        budgetGoals: structuredClone(initialBudgetGoals),
        savingsGoals: structuredClone(initialSavingsGoals),
      }

    default:
      return state
  }
}

export function persistState(state) {
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        role: state.role,
        theme: state.theme,
        colorMode: state.colorMode,
        notificationsEnabled: state.notificationsEnabled,
        activeView: state.activeView,
        filters: state.filters,
        transactions: state.transactions,
        budgetGoals: state.budgetGoals,
        savingsGoals: state.savingsGoals,
      }),
    )
  } catch {
    // Ignore storage failures so the UI remains usable even if persistence is blocked.
  }
}
