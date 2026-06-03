// Badge for attendance/leave status
export function StatusBadge({ status }) {
  const map = {
    Present:  { cls: 'badge-success', icon: '✅' },
    Late:     { cls: 'badge-warning', icon: '⏰' },
    'Half Day':{ cls: 'badge-info',    icon: '🌗' },
    Absent:   { cls: 'badge-danger',  icon: '❌' },
    Approved: { cls: 'badge-success', icon: '✅' },
    Pending:  { cls: 'badge-warning', icon: '⏳' },
    Rejected: { cls: 'badge-danger',  icon: '❌' },
    Active:   { cls: 'badge-success', icon: '🟢' },
    Inactive: { cls: 'badge-gray',    icon: '⭕' },
  };
  const { cls = 'badge-gray', icon = '•' } = map[status] || {};
  return <span className={`badge ${cls}`}>{icon} {status}</span>;
}

// Pagination component
export function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;
  const items = [];
  for (let i = 1; i <= pages; i++) items.push(i);

  return (
    <div className="pagination" style={{ justifyContent: 'center', marginTop: 16 }}>
      <button className="page-btn" disabled={page === 1} onClick={() => onPageChange(page - 1)}>‹</button>
      {items.map(i => (
        <button key={i} className={`page-btn ${i === page ? 'active' : ''}`} onClick={() => onPageChange(i)}>{i}</button>
      ))}
      <button className="page-btn" disabled={page === pages} onClick={() => onPageChange(page + 1)}>›</button>
    </div>
  );
}

// Skeleton rows for table loading
export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c}><div className="skeleton" style={{ height: 16, width: c === 0 ? 140 : c === cols - 1 ? 80 : 100 }} /></td>
          ))}
        </tr>
      ))}
    </>
  );
}

// Card skeleton
export function CardSkeleton({ count = 4 }) {
  return (
    <div className="stats-grid-4" style={{ gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="stat-card">
          <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 14 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="skeleton" style={{ height: 12, width: '60%' }} />
            <div className="skeleton" style={{ height: 28, width: '40%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Empty state
export function EmptyState({ icon = '📭', title = 'No data found', message = 'Nothing to show here yet.', action }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

// Stat card
export function StatCard({ icon, label, value, sub, iconBg = 'linear-gradient(135deg,#6366f1,#4f46e5)', trend }) {
  return (
    <div className="stat-card fade-in-up">
      <div className="stat-icon" style={{ background: iconBg }}>{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      {trend !== undefined && (
        <div style={{ fontSize: 12, color: trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 700 }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

// Avatar with initials
export function Avatar({ name = '', size = 'md', style = {} }) {
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const sz = size === 'lg' ? 52 : size === 'xl' ? 72 : 36;
  const fs = size === 'lg' ? 20 : size === 'xl' ? 28 : 14;
  const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div style={{
      width: sz, height: sz, borderRadius: '50%', flexShrink: 0,
      background: `linear-gradient(135deg, ${color}, ${color}bb)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: fs, fontWeight: 700, color: '#fff',
      textTransform: 'uppercase', ...style,
    }}>
      {initials}
    </div>
  );
}

// Confirm modal
export function ConfirmModal({ open, title, message, onConfirm, onCancel, loading, variant = 'danger' }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onCancel}>✕</button>
        </div>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>{message}</p>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`btn btn-${variant}`} onClick={onConfirm} disabled={loading}>
            {loading ? <><span className="spinner" /> Processing...</> : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Search bar
export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="search-bar">
      <span className="search-icon">🔍</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      {value && <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 14 }} onClick={() => onChange('')}>✕</button>}
    </div>
  );
}

// Leave type badge
export function LeaveTypeBadge({ type }) {
  const map = {
    'Casual Leave':    { cls: 'badge-info',    icon: '🌴' },
    'Sick Leave':      { cls: 'badge-danger',  icon: '🤒' },
    'Earned Leave':    { cls: 'badge-success', icon: '💰' },
    'Unpaid Leave':    { cls: 'badge-purple',  icon: '🚨' },
  };
  const { cls = 'badge-gray', icon = '📋' } = map[type] || {};
  return <span className={`badge ${cls}`}>{icon} {type}</span>;
}
