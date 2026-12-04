import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Palette, ShieldCheck, Sparkles, Store, Zap } from 'lucide-react';
import FormField from '../components/FormField.jsx';
import { CharacterAvatar, LumenLogoMark, StoreHeroIllustration } from '../components/BrandGraphics.jsx';
import { getDefaultPathForRole, getStoredSession, getStoredSettings, saveSession, SETTINGS_KEY } from '../lib/auth.ts';
import { applyThemeSettings, getThemeById, resolveThemeId, THEMES } from '../lib/theme.ts';
import { login } from '../services/api.js';

/** @param {{ portalRole?: 'admin' | 'salesperson' | null }} props */
export default function LoginPage({ portalRole = null }) {
  const session = getStoredSession(portalRole || undefined);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [settingsState, setSettingsState] = useState(getStoredSettings);

  const activeRole = portalRole === 'salesperson' ? 'salesperson' : 'admin';
  const activeThemeId = resolveThemeId(settingsState);
  const heading = portalRole === 'admin' ? 'Admin Command Portal' : portalRole === 'salesperson' ? 'Cashier & Sales Portal' : 'Sign In to Lumensoft';
  const roleHint =
    portalRole === 'admin'
      ? 'Sign in with administrator credentials to manage inventory, staff, and analytics.'
      : portalRole === 'salesperson'
        ? 'Sign in with your cashier account to open the Point of Sale register.'
        : 'Use your account credentials to continue.';

  useEffect(() => {
    if (session?.token && session.role) {
      navigate(getDefaultPathForRole(session.role), { replace: true });
    }
  }, [navigate, session]);

  const handleThemeQuickSwitch = (themeId) => {
    const chosen = getThemeById(themeId);
    const updated = { ...getStoredSettings(), theme: chosen.id, darkMode: chosen.isDark };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    setSettingsState(updated);
    applyThemeSettings(updated);
    window.dispatchEvent(new Event('lumensoft:settings'));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await login({ email, password });
      const user = response.data?.user;
      if (!response.data?.token || !user?.role) {
        throw new Error('Login failed.');
      }

      if (portalRole && user.role !== portalRole) {
        const requiredRoleName = portalRole === 'admin' ? 'admin' : 'salesperson';
        const message = `This link accepts ${requiredRoleName} credentials only.`;
        setError(message);
        Swal.fire('Wrong portal', message, 'warning');
        return;
      }

      saveSession(
        {
          token: response.data.token,
          role: user.role,
          email: user.email,
          displayName: user.displayName || user.email,
          salespersonId: user.salespersonId ?? null,
        },
        user.role
      );
      navigate(getDefaultPathForRole(user.role), { replace: true });
    } catch (loginError) {
      const message = loginError?.response?.data?.message || 'Invalid email or password.';
      setError(message);
      Swal.fire('Login failed', message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split-shell">
      <div className="ambient-grid" />

      {/* Left Brand Showcase */}
      <div className="d-none d-lg-flex col-lg-6 auth-showcase-pane">
        <div className="auth-showcase-orb" style={{ width: 320, height: 320, background: '#38bdf8', top: -80, right: -60 }} />
        <div className="auth-showcase-orb" style={{ width: 260, height: 260, background: '#f472b6', bottom: -70, left: -40 }} />

        <div className="position-relative z-1 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <div className="brand-mark">
              <LumenLogoMark size={24} />
            </div>
            <div>
              <h4 className="mb-0 fw-bold text-white">{settingsState.companyName || 'Lumensoft POS'}</h4>
              <small style={{ color: 'rgba(255,255,255,0.72)' }}>Enterprise Point of Sale</small>
            </div>
          </div>
          <span className="badge rounded-pill px-3 py-2" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>
            <Sparkles size={13} className="me-1" /> v2.0 Studio UI
          </span>
        </div>

        <div className="position-relative z-1 my-auto py-4 text-center">
          <div className="animate-float d-inline-block mb-3">
            <StoreHeroIllustration role={activeRole} />
          </div>
          <h2 className="fw-bold text-white mb-2">
            {activeRole === 'admin' ? 'Command Your Entire Retail Floor' : 'Lightning-Fast Checkout Terminal'}
          </h2>
          <p className="mx-auto mb-4" style={{ maxWidth: 460, color: 'rgba(255,255,255,0.8)' }}>
            Real-time inventory intelligence, isolated dual-session portals, thermal receipt printing, and curated workspace themes.
          </p>

          <div className="row g-3 text-start mx-auto" style={{ maxWidth: 500 }}>
            {[
              { icon: ShieldCheck, title: 'Role Isolation', desc: 'Concurrent Admin & Sales sessions' },
              { icon: Zap, title: 'Instant Billing', desc: 'Smart search & live receipt preview' },
              { icon: Store, title: 'Live Analytics', desc: 'Margin & revenue pulse tracking' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div className="col-4" key={item.title}>
                  <div className="p-3 rounded-4 h-100" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)' }}>
                    <Icon size={18} className="mb-2 text-white" />
                    <div className="fw-bold small text-white">{item.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.72)' }}>{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="position-relative z-1 d-flex align-items-center justify-content-between flex-wrap gap-2">
          <span className="small d-flex align-items-center gap-2" style={{ color: 'rgba(255,255,255,0.78)' }}>
            <Palette size={15} /> Preview Theme:
          </span>
          <div className="d-flex align-items-center gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                title={theme.name}
                onClick={() => handleThemeQuickSwitch(theme.id)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  border: activeThemeId === theme.id ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.4)',
                  background: `linear-gradient(135deg, ${theme.preview.accent}, ${theme.preview.secondary})`,
                  cursor: 'pointer',
                  transform: activeThemeId === theme.id ? 'scale(1.18)' : 'scale(1)',
                  transition: 'transform 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="auth-form-pane">
        <div className="auth-card-heavy animate-fade-up">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-3">
              <CharacterAvatar role={activeRole} size={52} />
              <div>
                <span className="pill-badge pill-accent mb-1 text-uppercase" style={{ fontSize: '0.68rem' }}>
                  {activeRole === 'admin' ? 'Administrator' : 'Salesperson'}
                </span>
                <h4 className="mb-0 fw-bold">{heading}</h4>
              </div>
            </div>
          </div>

          <p className="text-muted small mb-4">{roleHint}</p>

          {/* Portal Switcher */}
          <div
            className="d-flex p-1 rounded-4 mb-4"
            style={{ background: 'var(--surface-muted)', border: '1px solid var(--border-color)' }}
          >
            <Link
              to="/admin/login"
              className={`flex-fill text-center text-decoration-none py-2 rounded-3 small fw-semibold ${
                activeRole === 'admin' ? 'btn-accent' : 'text-muted'
              }`}
            >
              Admin Portal
            </Link>
            <Link
              to="/sales/login"
              className={`flex-fill text-center text-decoration-none py-2 rounded-3 small fw-semibold ${
                activeRole === 'salesperson' ? 'btn-accent' : 'text-muted'
              }`}
            >
              Salesperson Portal
            </Link>
          </div>

          <form onSubmit={handleLogin}>
            <FormField label="Email Address">
              <div className="input-group">
                <span className="input-group-text">
                  <Mail size={16} />
                </span>
                <input
                  className="form-control"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  placeholder="name@lumensoft.com"
                  required
                />
              </div>
            </FormField>

            <FormField label="Password" className="mt-3">
              <div className="input-group">
                <span className="input-group-text">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="input-group-text"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            {error ? <div className="alert alert-danger py-2 mt-3 mb-0 small">{error}</div> : null}

            <div className="small text-muted my-3 text-center">
              Passwords for salespersons are provisioned via the Admin Panel.
            </div>

            <button className="btn-accent w-100 py-2 fs-6" type="submit" disabled={submitting}>
              {submitting ? 'Authenticating...' : `Enter ${activeRole === 'admin' ? 'Admin' : 'Sales'} Workspace`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
