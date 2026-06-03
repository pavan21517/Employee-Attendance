import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

/* ─── Demo credentials per tab ─────────────────────────────────────────── */
const ADMIN_ACCOUNTS = [
  { label: '🔴 Super Admin', email: 'admin@gmail.com', pw: 'Admin@143' },
  { label: '🟡 IT Admin', email: 'it@gmail.com', pw: 'ItAdmin@143' },
];

const EMPLOYEE_ACCOUNTS = [
  { label: '🟢 Employee', email: 'alice@company.com', pw: 'Alice@143' },
];

/* ─── Inline styles (no external CSS file needed) ──────────────────────── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  :root {
    --bg:        #0b0f1a;
    --surface:   #111827;
    --surface-2: #1a2235;
    --border:    rgba(255,255,255,0.08);
    --accent-a:  #4f8ef7;   /* admin blue  */
    --accent-e:  #22c986;   /* employee green */
    --text-1:    #f1f5ff;
    --text-2:    #8b96b0;
    --text-3:    #5a6480;
    --radius:    14px;
    --trans:     .2s ease;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .lp-bg {
    min-height: 100vh;
    background: var(--bg);
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  /* Ambient blobs */
  .lp-blob {
    position: absolute; border-radius: 50%; filter: blur(90px);
    pointer-events: none; opacity: .35;
  }
  .lp-blob-1 { width: 440px; height: 440px; background: #1e3a8a; top: -120px; left: -160px; }
  .lp-blob-2 { width: 360px; height: 360px; background: #064e3b; bottom: -100px; right: -120px; }

  /* Card */
  .lp-card {
    position: relative; z-index: 1;
    width: 100%; max-width: 460px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 40px 36px 36px;
    box-shadow: 0 24px 80px rgba(0,0,0,.6);
    animation: fadeUp .45s ease both;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Logo */
  .lp-logo {
    display: flex; align-items: center; gap: 12px; margin-bottom: 28px;
  }
  .lp-logo-icon {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg,#1d4ed8,#3b82f6);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }
  .lp-logo-text {
    font-family: 'Syne', sans-serif; font-size: 1.35rem; font-weight: 800;
    color: var(--text-1);
  }
  .lp-logo-text span { color: var(--accent-a); }
  .lp-logo-sub { font-size: 10px; color: var(--text-3); letter-spacing: .08em; text-transform: uppercase; margin-top: 1px; }

  /* Tab strip */
  .lp-tabs {
    display: grid; grid-template-columns: 1fr 1fr;
    background: var(--surface-2);
    border-radius: 10px;
    padding: 4px;
    margin-bottom: 28px;
    border: 1px solid var(--border);
  }
  .lp-tab {
    padding: 9px 0;
    border: none; background: transparent;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: .88rem; font-weight: 500;
    color: var(--text-3);
    cursor: pointer;
    transition: all var(--trans);
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .lp-tab.active-admin {
    background: linear-gradient(135deg, #1d4ed8, #3b82f6);
    color: #fff;
    box-shadow: 0 4px 16px rgba(59,130,246,.35);
  }
  .lp-tab.active-employee {
    background: linear-gradient(135deg, #065f46, #059669);
    color: #fff;
    box-shadow: 0 4px 16px rgba(5,150,105,.35);
  }
  .lp-tab:not(.active-admin):not(.active-employee):hover {
    color: var(--text-1);
    background: rgba(255,255,255,.05);
  }

  /* Title */
  .lp-title {
    font-family: 'Syne', sans-serif;
    font-size: 1.55rem; font-weight: 700;
    color: var(--text-1); margin-bottom: 4px;
  }
  .lp-sub { font-size: .88rem; color: var(--text-3); margin-bottom: 24px; }

  /* Form */
  .lp-form { display: flex; flex-direction: column; gap: 18px; }

  .form-group { display: flex; flex-direction: column; gap: 6px; }

  .form-label {
    font-size: .8rem; font-weight: 500;
    color: var(--text-2); letter-spacing: .03em;
  }
  .form-label span { color: #f87171; margin-left: 2px; }

  .form-input {
    width: 100%;
    padding: 11px 14px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-1);
    font-family: 'DM Sans', sans-serif;
    font-size: .92rem;
    outline: none;
    transition: border-color var(--trans), box-shadow var(--trans);
  }
  .form-input::placeholder { color: var(--text-3); }
  .form-input:focus {
    border-color: var(--focus-color, var(--accent-a));
    box-shadow: 0 0 0 3px var(--focus-shadow, rgba(79,142,247,.15));
  }
  .form-input.error { border-color: #f87171; }
  .form-error { font-size: .78rem; color: #f87171; }

  .pw-wrapper { position: relative; }
  .pw-toggle {
    position: absolute; right: 12px; top: 50%;
    transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    font-size: 16px; line-height: 1;
    padding: 4px;
  }

  /* Buttons */
  .btn-submit {
    width: 100%;
    padding: 13px;
    border: none; border-radius: var(--radius);
    font-family: 'DM Sans', sans-serif;
    font-size: .95rem; font-weight: 600;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: all var(--trans);
  }
  .btn-admin {
    background: linear-gradient(135deg, #1d4ed8, #3b82f6);
    color: #fff;
    box-shadow: 0 6px 24px rgba(59,130,246,.3);
  }
  .btn-admin:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }

  .btn-employee {
    background: linear-gradient(135deg, #065f46, #059669);
    color: #fff;
    box-shadow: 0 6px 24px rgba(5,150,105,.3);
  }
  .btn-employee:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }

  .btn-submit:disabled { opacity: .6; cursor: not-allowed; transform: none; }

  /* Spinner */
  .spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(255,255,255,.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin .7s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Auth link */
  .lp-link {
    text-align: center;
    margin-top: 20px;
    font-size: .84rem; color: var(--text-3);
  }
  .lp-link a { color: var(--accent-a); text-decoration: none; font-weight: 500; }
  .lp-link a:hover { text-decoration: underline; }

  /* Demo hint box */
  .demo-box {
    margin-top: 20px;
    padding: 14px 16px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  .demo-box-title {
    font-size: 10px; font-weight: 700;
    color: var(--text-3);
    text-transform: uppercase; letter-spacing: .08em;
    margin-bottom: 8px;
  }
  .demo-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 5px 0;
    border-bottom: 1px solid var(--border);
    cursor: pointer;
    transition: background var(--trans);
    border-radius: 4px;
    padding: 5px 6px;
  }
  .demo-row:last-child { border-bottom: none; }
  .demo-row:hover { background: rgba(255,255,255,.04); }
  .demo-row span:first-child { font-size: .8rem; color: var(--text-2); }
  .demo-row span:last-child { font-size: .75rem; color: var(--text-3); font-family: monospace; }
  .demo-hint { font-size: .72rem; color: var(--text-3); margin-top: 6px; text-align: center; }
`;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('admin');    // 'admin' | 'employee'
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAdmin = tab === 'admin';

  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm();

  /* Switch tab — reset form */
  const switchTab = (t) => { setTab(t); reset(); setShowPw(false); };

  /* Auto-fill demo credentials on row click */
  const fillCreds = (email, pw) => {
    setValue('email', email);
    setValue('password', pw);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await login(data.email, data.password);
    setLoading(false);
    if (result.success) {
      toast.success(isAdmin ? 'Welcome, Admin! 🔐' : 'Welcome back! 👋');
    } else {
      toast.error(result.message);
    }
  };

  const accounts = isAdmin ? ADMIN_ACCOUNTS : EMPLOYEE_ACCOUNTS;

  /* CSS variable overrides per tab for focus rings */
  const focusVars = isAdmin
    ? { '--focus-color': '#3b82f6', '--focus-shadow': 'rgba(59,130,246,.15)' }
    : { '--focus-color': '#059669', '--focus-shadow': 'rgba(5,150,105,.15)' };

  return (
    <>
      <style>{css}</style>

      <div className="lp-bg">
        <div className="lp-blob lp-blob-1" />
        <div className="lp-blob lp-blob-2" />

        <div className="lp-card" style={focusVars}>

          {/* Logo */}
          <div className="lp-logo">
            <div className="lp-logo-icon">🏢</div>
            <div>
              <div
                className="lp-logo-text"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 1000,
                  letterSpacing: "-0.5px"
                }}
              >
                Attendly
              </div>              
              <div className="lp-logo-sub">HRMS Platform</div>
            </div>
          </div>

          {/* Tab strip */}
          <div className="lp-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={isAdmin}
              className={`lp-tab ${isAdmin ? 'active-admin' : ''}`}
              onClick={() => switchTab('admin')}
            >
              🔐 Admin Login
            </button>
            <button
              role="tab"
              aria-selected={!isAdmin}
              className={`lp-tab ${!isAdmin ? 'active-employee' : ''}`}
              onClick={() => switchTab('employee')}
            >
              👤 Employee Login
            </button>
          </div>

          {/* Title */}
          <h1 className="lp-title">
            {isAdmin ? 'Admin Portal' : 'Employee Portal'}
          </h1>
          <p className="lp-sub">
            {isAdmin
              ? 'Sign in with your administrator credentials'
              : 'Sign in to view your attendance & payroll'}
          </p>

          {/* Form */}
          <form className="lp-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Email Address <span>*</span></label>
              <input
                className={`form-input ${errors.email ? 'error' : ''}`}
                type="email"
                placeholder={isAdmin ? 'admin@company.com' : 'you@company.com'}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' },
                })}
              />
              {errors.email && <span className="form-error">⚠ {errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password <span>*</span></label>
              <div className="pw-wrapper">
                <input
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  style={{ paddingRight: 44 }}
                  {...register('password', { required: 'Password is required' })}
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
              {errors.password && <span className="form-error">⚠ {errors.password.message}</span>}
            </div>

            <button
              type="submit"
              className={`btn-submit ${isAdmin ? 'btn-admin' : 'btn-employee'}`}
              disabled={loading}
            >
              {loading
                ? <><span className="spinner" /> Signing in…</>
                : isAdmin ? '🔐 Sign In as Admin' : '👤 Sign In as Employee'}
            </button>
          </form>

          {/* Demo accounts */}
          {/* <div className="demo-box">
            <div className="demo-box-title">
              {isAdmin ? '🔑 Admin Demo Accounts' : '🟢 Employee Demo Accounts'} — click to fill
            </div>
            {accounts.map((c) => (
              <div
                key={c.email}
                className="demo-row"
                onClick={() => fillCreds(c.email, c.pw)}
                title="Click to auto-fill"
              >
                <span>{c.label}</span>
                <span>{c.email}</span>
              </div>
            ))}
            <div className="demo-hint">Click a row to auto-fill credentials</div>
          </div> */}

          <div className="lp-link">
            Don't have an account? <Link to="/register">Register here</Link>
          </div>

        </div>
      </div>
    </>
  );
}