import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  Users,
  ShoppingCart,
  FileText,
  Settings,
  LogOut,
  Menu,
  Bell,
  Search,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Trash2,
  Clock,
  X,
} from 'lucide-react';
import { clearSession, getRoleFromPath, getRoleMenu, getStoredSession, getStoredSettings, SETTINGS_KEY } from '../lib/auth.ts';
import { applyThemeSettings, getThemeById, resolveThemeId, THEMES } from '../lib/theme.ts';
import { CharacterAvatar, LumenLogoMark } from '../components/BrandGraphics.jsx';
import CommandPalette from '../components/CommandPalette.jsx';
import Footer from '../components/Footer.jsx';

const iconMap = {
  dashboard: LayoutDashboard,
  boxes: Boxes,
  users: Users,
  cart: ShoppingCart,
  receipt: FileText,
  settings: Settings,
};

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const role = getRoleFromPath(location.pathname) || 'salesperson';
  const session = getStoredSession(role);
  const basePath = role === 'admin' ? '/admin' : '/sales';
  const displayName = session?.displayName || session?.email || (role === 'admin' ? 'Admin' : 'Salesperson');

  const menu = getRoleMenu(role).map((item) => ({
    ...item,
    to: `${basePath}/${item.to}`,
    icon: iconMap[item.icon],
  }));

  const pageTitle = menu.find((item) => location.pathname === item.to)?.label || 'Point of Sale';

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsState, setSettingsState] = useState(getStoredSettings);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const activeThemeId = resolveThemeId(settingsState);
  const activeTheme = getThemeById(activeThemeId);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
    setShowThemePicker(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const loadNotifications = () => {
      try {
        const settings = getStoredSettings();
        if (settings.notificationsEnabled === false) {
          setNotifications([]);
          return;
        }
        const stored = JSON.parse(localStorage.getItem('lumensoft-notifications') || '[]');
        setNotifications(stored);
      } catch {
        setNotifications([]);
      }
    };

    const syncTheme = () => {
      const next = getStoredSettings();
      setSettingsState(next);
      applyThemeSettings(next);
    };

    loadNotifications();
    syncTheme();

    window.addEventListener('lumensoft:notifications', loadNotifications);
    window.addEventListener('lumensoft:settings', syncTheme);
    window.addEventListener('storage', loadNotifications);
    window.addEventListener('storage', syncTheme);

    return () => {
      window.removeEventListener('lumensoft:notifications', loadNotifications);
      window.removeEventListener('lumensoft:settings', syncTheme);
      window.removeEventListener('storage', loadNotifications);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const handleLogout = () => {
    clearSession(role);
    navigate(role === 'admin' ? '/admin/login' : '/sales/login');
  };

  const selectTheme = (themeId) => {
    const chosen = getThemeById(themeId);
    const updated = {
      ...getStoredSettings(),
      theme: chosen.id,
      darkMode: chosen.isDark,
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    setSettingsState(updated);
    applyThemeSettings(updated);
    window.dispatchEvent(new Event('lumensoft:settings'));
  };

  const clearAllNotifications = () => {
    localStorage.setItem('lumensoft-notifications', '[]');
    setNotifications([]);
    window.dispatchEvent(new Event('lumensoft:notifications'));
  };

  return (
    <div className="app-shell">
      <div className="ambient-grid" />

      {mobileMenuOpen ? <div className="sidebar-backdrop d-lg-none" onClick={() => setMobileMenuOpen(false)} /> : null}

      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-lockup">
            <div className="brand-mark">
              <LumenLogoMark size={22} />
            </div>
            {!sidebarCollapsed ? (
              <div className="text-truncate">
                <h5 className="mb-0 text-white fw-bold text-truncate">
                  {settingsState.companyName || 'Lumensoft'}
                </h5>
                <small style={{ color: 'rgba(255,255,255,0.62)' }}>Retail Suite</small>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn-sm border-0 text-white d-none d-lg-inline-flex p-1 opacity-75"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <button
            type="button"
            className="btn btn-sm border-0 text-white d-lg-none p-1"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {!sidebarCollapsed ? (
          <div className="sidebar-role-card">
            <CharacterAvatar role={role} size={42} name={displayName} />
            <div className="min-w-0">
              <div className="fw-semibold text-white text-truncate small">{displayName}</div>
              <div className="d-flex align-items-center gap-1" style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.68)' }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#34d399',
                    display: 'inline-block',
                  }}
                />
                <span className="text-capitalize">{role} Session</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="d-flex justify-content-center">
            <CharacterAvatar role={role} size={42} name={displayName} />
          </div>
        )}

        <div>
          {!sidebarCollapsed ? <div className="nav-section-label">Workspace</div> : null}
          <nav className="nav-links">
            {menu.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} />
                  {!sidebarCollapsed ? <span>{item.label}</span> : null}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          {!sidebarCollapsed ? (
            <div
              className="px-2 py-2 rounded-3 d-flex align-items-center justify-content-between small"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.75)' }}
            >
              <span className="d-flex align-items-center gap-1">
                <Sparkles size={13} /> {activeTheme.name}
              </span>
            </div>
          ) : null}
          <button
            type="button"
            className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2 rounded-3 py-2"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            {!sidebarCollapsed ? <span>Logout</span> : null}
          </button>
        </div>
      </aside>

      <main className="content-area">
        <header className="topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              className="icon-btn-glass d-lg-none"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="d-flex align-items-center gap-2">
                <h4 className="mb-0 fw-bold">{pageTitle}</h4>
                <span className="pill-badge pill-accent d-none d-sm-inline-flex text-capitalize">
                  {role}
                </span>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="command-trigger"
              onClick={() => setCommandOpen(true)}
              title="Quick Navigation & Themes (Ctrl+K)"
            >
              <Search size={15} />
              <span className="small d-none d-md-inline">Quick jump or theme...</span>
              <span className="kbd-pill d-none d-md-inline">Ctrl K</span>
            </button>

            <div className="d-none d-xl-flex align-items-center gap-1 px-3 py-2 rounded-pill small fw-semibold font-mono-num"
              style={{ background: 'var(--surface-muted)', border: '1px solid var(--border-color)' }}
            >
              <Clock size={14} style={{ color: 'var(--accent)' }} />
              <span>{clockText}</span>
            </div>

            <button
              type="button"
              className="icon-btn-glass"
              onClick={() => {
                setShowThemePicker((prev) => !prev);
                setShowNotifications(false);
              }}
              title="Switch Theme"
              aria-label="Switch Theme"
            >
              <Palette size={18} />
            </button>

            <button
              type="button"
              className="icon-btn-glass"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowThemePicker(false);
              }}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {notifications.length > 0 ? (
                <span className="badge rounded-pill bg-danger notification-badge">
                  {notifications.length}
                </span>
              ) : null}
            </button>
          </div>
        </header>

        {showThemePicker ? (
          <div className="floating-popover animate-fade-up">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="mb-0 fw-bold">Theme Studio</h6>
                <small className="text-muted">Instant palette switch</small>
              </div>
              <button type="button" className="btn btn-sm btn-soft px-2 py-1" onClick={() => setShowThemePicker(false)}>
                <X size={14} />
              </button>
            </div>
            <div className="d-flex flex-column gap-2">
              {THEMES.map((theme) => {
                const selected = theme.id === activeThemeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className={`theme-swatch-card d-flex align-items-center justify-content-between p-2 ${selected ? 'selected' : ''}`}
                    onClick={() => selectTheme(theme.id)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 8,
                          background: `linear-gradient(135deg, ${theme.preview.sidebar} 0%, ${theme.preview.accent} 65%, ${theme.preview.secondary} 100%)`,
                          border: '1px solid var(--border-color)',
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div className="small fw-bold lh-sm">{theme.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>{theme.tagline}</div>
                      </div>
                    </div>
                    {selected ? <span className="pill-badge pill-accent">Active</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {showNotifications ? (
          <div className="floating-popover animate-fade-up">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-bold">Activity Alerts</h6>
              {notifications.length > 0 ? (
                <button
                  type="button"
                  className="btn btn-sm btn-soft px-2 py-1 d-flex align-items-center gap-1"
                  onClick={clearAllNotifications}
                >
                  <Trash2 size={13} /> Clear
                </button>
              ) : null}
            </div>
            {notifications.length === 0 ? (
              <p className="text-muted mb-0 small">No notifications available.</p>
            ) : (
              <div className="list-group list-group-flush">
                {notifications.map((n) => (
                  <div key={n.id} className="list-group-item px-0 py-2">
                    <div className="fw-semibold small">{n.message}</div>
                    <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </small>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        <div className="page-content animate-fade-up" key={location.pathname}>
          <Outlet />
        </div>

        <Footer />
      </main>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        menu={menu}
        onNavigate={(path) => navigate(path)}
        currentThemeId={activeThemeId}
        onSelectTheme={selectTheme}
      />
    </div>
  );
}
