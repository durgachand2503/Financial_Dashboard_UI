import { getThemePreview, themeOptions } from '../utils/themes'

export function ThemePicker({
  value,
  colorMode,
  onChange,
  variant = 'grid',
  ariaLabel = 'Select a theme palette',
}) {
  return (
    <div
      className={`theme-picker theme-picker--${variant}`}
      role="listbox"
      aria-label={ariaLabel}
    >
      {themeOptions.map((theme) => {
        const isActive = theme.id === value
        const preview = getThemePreview(theme.id, colorMode)

        return (
          <button
            key={theme.id}
            className={`theme-picker__option ${isActive ? 'is-active' : ''}`}
            type="button"
            role="option"
            aria-selected={isActive}
            aria-label={`Use ${theme.label}`}
            title={theme.label}
            onClick={() => onChange(theme.id)}
          >
            <span className="theme-picker__swatches" aria-hidden="true">
              {preview.map((color) => (
                <span
                  key={`${theme.id}-${color}`}
                  className="theme-picker__swatch"
                  style={{ '--theme-swatch': color }}
                />
              ))}
            </span>

            {variant === 'sidebar' ? (
              <span className="sr-only">{theme.label}</span>
            ) : (
              <span className="theme-picker__copy">
                <strong>{theme.label}</strong>
                <small>{theme.description}</small>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
