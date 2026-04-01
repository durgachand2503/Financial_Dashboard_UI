export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state animate-fade">
      <div className="empty-state__halo" aria-hidden="true" />
      <div className="empty-state__illustration" aria-hidden="true">
        <svg viewBox="0 0 120 120" role="presentation">
          <rect x="18" y="20" width="84" height="72" rx="16" />
          <path d="M36 48h48" />
          <path d="M36 64h32" />
          <circle cx="82" cy="76" r="10" />
          <path d="M89 83l9 9" />
        </svg>
      </div>
      <p className="eyebrow">Nothing here yet</p>
      <h3>{title}</h3>
      <p>{description}</p>
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  )
}
