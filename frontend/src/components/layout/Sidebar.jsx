import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const employeeNav = [
  { icon: '📊', label: 'Dashboard', to: '/dashboard' },
  { icon: '🕐', label: 'Attendance', to: '/attendance' },
  { icon: '📋', label: 'My Leaves', to: '/leaves' },
  { icon: '👤', label: 'Profile', to: '/profile' },
];

const adminNav = [
  { icon: '📊', label: 'Dashboard', to: '/admin/dashboard' },
  { icon: '👥', label: 'Employees', to: '/admin/employees' },
  { icon: '🕐', label: 'Attendance', to: '/admin/attendance' },
  { icon: '📋', label: 'Leave Requests', to: '/admin/leaves' },
  { icon: '👤', label: 'Profile', to: '/admin/profile' },
];

const superNav = [
  { icon: '📊', label: 'Dashboard', to: '/super/dashboard' },
  { icon: '👥', label: 'All Employees', to: '/super/employees' },
  { icon: '🕐', label: 'Attendance', to: '/super/attendance' },
  { icon: '📋', label: 'Leave Requests', to: '/super/leaves' },
  { icon: '👤', label: 'Profile', to: '/super/profile' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = user?.role === 'superadmin' ? superNav
    : user?.role === 'admin' ? adminNav
    : employeeNav;

  const roleLabel = user?.role === 'superadmin' ? 'Super Admin'
    : user?.role === 'admin' ? 'Dept Admin'
    : 'Employee';

  const roleColor = user?.role === 'superadmin' ? '#ef4444'
    : user?.role === 'admin' ? '#f59e0b'
    : '#10b981';

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay show" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">🏢</div>
          <div>
            <div className="sidebar-logo-text">Attendly</div>
            <div className="sidebar-logo-sub">HRMS Platform</div>
          </div>
        </div>

        {/* Role Badge */}
        <div style={{ padding: '12px 20px 0' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', borderRadius: 99,
            background: `${roleColor}20`, border: `1px solid ${roleColor}40`,
            fontSize: 11, fontWeight: 700, color: roleColor,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: roleColor, display: 'inline-block' }} />
            {roleLabel} — {user?.department}
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <span className="nav-section-label">Navigation</span>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <div className="divider" style={{ margin: '12px 0' }} />

          <button className="nav-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
            <span className="nav-icon">🚪</span>
            Sign Out
          </button>
        </nav>

        {/* User info */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar" style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}aa)` }}>
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.employeeId} • {user?.department}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
