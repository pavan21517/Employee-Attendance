import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

const DEPARTMENTS = [
  'Sales','HR','Finance','Marketing','IT',
  'Operations','Customer Support','Administration','Procurement','Quality Assurance',
];

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await authRegister(data);
    setLoading(false);
    if (result.success) {
      toast.success('Account created! Please log in.');
      navigate('/login');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-bg" style={{ padding: '40px 20px' }}>
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <div className="auth-logo-icon">🏢</div>
          <div>
            <div className="auth-logo-text">Attend<span>Pro</span></div>
            <div style={{ fontSize: 10, color: 'var(--text-3)' }}>HRMS Platform</div>
          </div>
        </div>

        <h1 className="auth-title">Create Account</h1>
        <p className="auth-sub">Register as an employee to access the portal</p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name <span>*</span></label>
              <input
                className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="John Doe"
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 3, message: 'Min 3 characters' },
                })}
              />
              {errors.name && <span className="form-error">⚠ {errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Employee ID <span>*</span></label>
              <input
                className={`form-input ${errors.employeeId ? 'error' : ''}`}
                placeholder="EMP001"
                {...register('employeeId', { required: 'Employee ID is required' })}
              />
              {errors.employeeId && <span className="form-error">⚠ {errors.employeeId.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address <span>*</span></label>
            <input
              className={`form-input ${errors.email ? 'error' : ''}`}
              type="email"
              placeholder="you@company.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' },
              })}
            />
            {errors.email && <span className="form-error">⚠ {errors.email.message}</span>}
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Department <span>*</span></label>
              <select className={`form-select ${errors.department ? 'error' : ''}`}
                {...register('department', { required: 'Department is required' })}>
                <option value="">Select Department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department && <span className="form-error">⚠ {errors.department.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Designation</label>
              <input
                className="form-input"
                placeholder="e.g. Software Engineer"
                {...register('designation')}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password <span>*</span></label>
            <div className="pw-wrapper">
              <input
                className={`form-input ${errors.password ? 'error' : ''}`}
                type={showPw ? 'text' : 'password'}
                placeholder="Min 8 chars, uppercase, lowercase, number, special"
                style={{ paddingRight: 44 }}
                {...register('password', {
                  required: 'Password is required',
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/,
                    message: 'Must have uppercase, lowercase, number & special char (min 8)',
                  },
                })}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
            {errors.password && <span className="form-error">⚠ {errors.password.message}</span>}
            <span className="form-hint">Example: Sales@143</span>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password <span>*</span></label>
            <div className="pw-wrapper">
              <input
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                type={showCPw ? 'text' : 'password'}
                placeholder="Repeat your password"
                style={{ paddingRight: 44 }}
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: v => v === password || 'Passwords do not match',
                })}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowCPw(!showCPw)}>
                {showCPw ? '🙈' : '👁'}
              </button>
            </div>
            {errors.confirmPassword && <span className="form-error">⚠ {errors.confirmPassword.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account...</> : '✅ Create Account'}
          </button>
        </form>

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
