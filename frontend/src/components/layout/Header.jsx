import { useAuth } from '../../context/AuthContext.jsx';

export default function Header({ title, onMenuToggle }) {
  const { user, theme, toggleTheme } = useAuth();

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const roleColor = user?.role === 'superadmin' ? '#ef4444'
    : user?.role === 'admin' ? '#f59e0b'
    : '#10b981';

  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          ☰
        </button>
        <div>
          <div className="header-title">{title}</div>
          <div className="header-breadcrumb">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>

      <div className="header-right">
        {/* Department badge */}
        <div className="dept-badge" style={{ display: 'none' }}>
          🏬 {user?.department}
        </div>

        {/* Theme toggle */}
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* User avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="avatar" style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)`, cursor: 'default' }}>
            {getInitials(user?.name)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{user?.name?.split(' ')[0]}</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'capitalize' }}>{user?.role === 'superadmin' ? 'Super Admin' : user?.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
