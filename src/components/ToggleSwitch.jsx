export function ToggleSwitch({
  label,
  description,
  checked,
  onChange,
  id,
}) {
  return (
    <label className="toggle-switch-row" htmlFor={id}>
      <span className="toggle-switch-row__copy">
        <strong>{label}</strong>
        <small>{description}</small>
      </span>

      <span className="toggle-switch">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="toggle-switch__track" aria-hidden="true">
          <span className="toggle-switch__thumb" />
        </span>
      </span>
    </label>
  )
}
