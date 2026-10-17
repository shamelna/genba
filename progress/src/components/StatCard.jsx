export function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-accent" />
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

export function ProgressBar({ percent, color = '#F59E0B' }) {
  return (
    <span className="progress-bar">
      <span className="progress-bar-fill" style={{ width: `${percent}%`, background: color }} />
    </span>
  )
}
