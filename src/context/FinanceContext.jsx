import { useEffect, useReducer } from 'react'
import {
  FinanceContext,
  financeReducer,
  loadInitialState,
  persistState,
} from './financeStore'

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadInitialState)

  useEffect(() => {
    persistState(state)
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  return (
    <FinanceContext.Provider value={{ state, dispatch }}>
      {children}
    </FinanceContext.Provider>
  )
}
