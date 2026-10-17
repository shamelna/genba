import { NavLink } from 'react-router-dom'

const liveItems = [
  { to: '/', label: 'Overview', dot: '#94A3B8' },
  { to: '/cohorts', label: 'Cohorts', dot: '#0F172A' },
  { to: '/courses', label: 'Courses', dot: '#0F172A' },
  { to: '/students', label: 'Students', dot: '#0F172A' },
]

const soonItems = [
  { label: 'Completions', dot: '#10B981' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand-mark">
        <span className="brand-gold-h" />
        <span className="brand-gold-v" />
        <span className="brand-amber" />
      </div>
      <h1>Genba Ikigai</h1>
      <p>PROGRESS DASHBOARD</p>

      <nav>
        {liveItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            {({ isActive }) => (
              <>
                <span className="nav-dot" style={{ background: isActive ? '#0F172A' : item.dot }} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}

        {soonItems.map((item) => (
          <span key={item.label} className="nav-item-soon">
            <span className="nav-dot" style={{ background: item.dot }} />
            {item.label}
            <span className="soon-tag">Soon</span>
          </span>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="divider" />
        <p>Synced from Teachable</p>
        <p>Last sync: 06:00 AEST</p>
      </div>
    </aside>
  )
}
