export function MobileNav({ items, activeView, onSelectView }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => {
        const IconComponent = item.icon
        const mobileLabel = item.shortLabel ?? item.label

        return (
          <button
            key={item.id}
            className={`mobile-bottom-nav__item ${
              activeView === item.id ? 'is-active' : ''
            }`}
            type="button"
            aria-label={item.label}
            aria-current={activeView === item.id ? 'page' : undefined}
            onClick={() => onSelectView(item.id)}
          >
            <span className="mobile-bottom-nav__pill" aria-hidden="true" />
            <IconComponent size={18} strokeWidth={2.1} />
            <span className="mobile-bottom-nav__label" aria-hidden="true">
              {mobileLabel}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
