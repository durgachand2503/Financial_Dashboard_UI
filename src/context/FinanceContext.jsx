import { useEffect, useReducer } from 'react'
import {
  FinanceContext,
  financeReducer,
  loadInitialState,
  persistState,
} from './financeStore'
import { getThemeTokens } from '../utils/themes'

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadInitialState)

  useEffect(() => {
    persistState(state)
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    const themeTokens = getThemeTokens(state.theme, state.colorMode)

    root.dataset.theme = state.theme
    root.dataset.colorMode = state.colorMode
    root.style.colorScheme = state.colorMode

    Object.entries(themeTokens).forEach(([tokenName, tokenValue]) => {
      root.style.setProperty(tokenName, tokenValue)
    })
  }, [state.colorMode, state.theme])

  return (
    <FinanceContext.Provider value={{ state, dispatch }}>
      {children}
    </FinanceContext.Provider>
  )
}
