export function ChartCard({ title, subtitle, children, actions }) {
  return (
    <section className="panel chart-card">
      <div className="chart-card__glow" aria-hidden="true" />
      <div className="panel-heading chart-card__heading">
        <div>
          <p className="eyebrow">Visualization</p>
          <h3>{title}</h3>
          <p className="panel-subtitle">{subtitle}</p>
        </div>
        {actions ? <div className="panel-actions chart-card__actions">{actions}</div> : null}
      </div>
      <div className="chart-frame">{children}</div>
    </section>
  )
}
