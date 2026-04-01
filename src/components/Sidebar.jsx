import { Eye, MoonStar, ShieldCheck, Sparkles, SunMedium } from 'lucide-react'
import { DropdownSelect } from './DropdownSelect'
import { useFinance } from '../context/useFinance'

export function Sidebar({ items, activeView, onSelectView }) {
  const { state, dispatch } = useFinance()
  const nextThemeLabel =
    state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  
  

  const roleOptions = [
    {
      value: 'admin',
      label: 'Admin',
      icon: ShieldCheck,
      tone: 'primary',
    },
    {
      value: 'viewer',
      label: 'Viewer',
      icon: Eye,
      tone: 'success',
    },
  ]

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <div className="brand-mark">FT</div>
        <div className="brand-copy">
          <h1>FinTrack</h1>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Primary navigation">
        {items.map((item) => {
          const IconComponent = item.icon

          return (
            <button
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'is-active' : ''}`}
              type="button"
              onClick={() => onSelectView(item.id)}
            >
              <span className="nav-item__rail" />
              <span className="nav-icon">
                <IconComponent size={18} strokeWidth={2.1} />
              </span>
              <span className="nav-copy">
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-note sidebar-note--role">
          <DropdownSelect
            label="Role Access"
            ariaLabel="Select role"
            value={state.role}
            options={roleOptions}
            variant="sidebar"
            placement="top"
            onChange={(nextRole) =>
              dispatch({
                type: 'SET_ROLE',
                payload: nextRole,
              })
            }
          />
        </div>

        <button
          className="ghost-button sidebar-theme-toggle"
          type="button"
          aria-label={nextThemeLabel}
          aria-pressed={state.theme === 'light'}
          title={nextThemeLabel}
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
        >
          {state.theme === 'dark' ? <SunMedium size={16} /> : <MoonStar size={16} />}
          <span>{state.theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>
    </aside>
  )
}
