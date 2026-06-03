import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Avatar, StatusBadge } from '../../components/shared/index.jsx';
import api from '../../services/api.js';

const DEPARTMENTS = [
  'Sales','HR','Finance','Marketing','IT','Operations',
  'Customer Support','Administration','Procurement','Quality Assurance',
];

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [activeTab, setActiveTab] = useState('info');

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      designation: user?.designation || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
  });

  const { register: regPw, handleSubmit: handlePwSubmit, formState: { errors: pwErrors }, reset: resetPw, watch: watchPw } = useForm();
  const newPw = watchPw('password');

  const onInfoSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: updated } = await api.put('/auth/profile', data);
      localStorage.setItem('userInfo', JSON.stringify(updated));
      toast.success('Profile updated successfully!');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const onPwSubmit = async (data) => {
    setLoading(true);
    try {
      await api.put('/auth/profile', { password: data.password, confirmPassword: data.confirmPassword });
      toast.success('Password changed successfully!');
      resetPw();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Password update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="My Profile">
      <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Profile header */}
        <div className="card">
          <div className="profile-header">
            <Avatar name={user?.name || ''} size="xl" />
            <div className="profile-meta">
              <div className="profile-name gradient-text">{user?.name}</div>
              <div className="profile-role">{user?.designation} • {user?.department}</div>
              <div className="profile-tags">
                <span className="tag">🪪 {user?.employeeId}</span>
                <span className="tag">📧 {user?.email}</span>
                <StatusBadge status={user?.status || 'Active'} />
                <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                  {user?.role === 'superadmin' ? '👑 Super Admin' : user?.role === 'admin' ? '🛡 Admin' : '👤 Employee'}
                </span>
              </div>
            </div>
          </div>

          <div className="info-grid">
            <div className="info-item"><label>Employee ID</label><p>{user?.employeeId}</p></div>
            <div className="info-item"><label>Department</label><p>{user?.department}</p></div>
            <div className="info-item"><label>Designation</label><p>{user?.designation}</p></div>
            <div className="info-item"><label>Role</label><p style={{ textTransform: 'capitalize' }}>{user?.role}</p></div>
            <div className="info-item"><label>Email</label><p>{user?.email}</p></div>
            <div className="info-item"><label>Status</label><p><StatusBadge status={user?.status || 'Active'} /></p></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>👤 Edit Info</button>
          <button className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>🔐 Security</button>
        </div>

        {/* Edit info */}
        {activeTab === 'info' && (
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: 'var(--text-2)' }}>✏️ Update Profile</h3>
            <form onSubmit={handleSubmit(onInfoSubmit)}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name <span>*</span></label>
                    <input className={`form-input ${errors.name ? 'error' : ''}`}
                      {...register('name', { required: 'Name required', minLength: { value: 3, message: 'Min 3 chars' } })} />
                    {errors.name && <span className="form-error">⚠ {errors.name.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation</label>
                    <input className="form-input" {...register('designation')} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" placeholder="+91 99999 00000" {...register('phone')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" value={user?.email} disabled />
                    <span className="form-hint">Email cannot be changed</span>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea className="form-input" rows={2} style={{ resize: 'vertical' }} {...register('address')} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <><span className="spinner" /> Saving...</> : '💾 Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Security */}
        {activeTab === 'security' && (
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: 'var(--text-2)' }}>🔐 Change Password</h3>
            <form onSubmit={handlePwSubmit(onPwSubmit)}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">New Password <span>*</span></label>
                  <div className="pw-wrapper">
                    <input className={`form-input ${pwErrors.password ? 'error' : ''}`}
                      type={showPw ? 'text' : 'password'}
                      style={{ paddingRight: 44 }}
                      placeholder="Min 8 chars with uppercase, lowercase, number, special"
                      {...regPw('password', {
                        required: 'Password required',
                        pattern: {
                          value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/,
                          message: 'Must include uppercase, lowercase, number & special char',
                        },
                      })} />
                    <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>{showPw ? '🙈' : '👁'}</button>
                  </div>
                  {pwErrors.password && <span className="form-error">⚠ {pwErrors.password.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password <span>*</span></label>
                  <input className={`form-input ${pwErrors.confirmPassword ? 'error' : ''}`}
                    type="password" placeholder="Repeat password"
                    {...regPw('confirmPassword', {
                      required: 'Please confirm password',
                      validate: v => v === newPw || 'Passwords do not match',
                    })} />
                  {pwErrors.confirmPassword && <span className="form-error">⚠ {pwErrors.confirmPassword.message}</span>}
                </div>
                <div style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.1)', borderRadius: 10, border: '1px solid rgba(245,158,11,0.25)' }}>
                  <p style={{ fontSize: 12, color: '#fbbf24', fontWeight: 500 }}>⚠️ Password requirements: Min 8 chars, uppercase letter, lowercase letter, number, and special character (e.g. Sales@143)</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <><span className="spinner" /> Updating...</> : '🔐 Update Password'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
}
