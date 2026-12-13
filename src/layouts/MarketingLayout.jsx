import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Briefcase, ChevronRight, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { marketingAuth } from '../authService';
import SignOutConfirmModal from '../components/SignOutConfirmModal';
import '../css/AdminLayout.css';

const navigation = [
  {
    label: 'Marketing Workspace',
    items: [{ path: '/', label: 'Marketing Team', icon: Briefcase }],
  },
];

export default function MarketingLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSignOutOpen, setIsSignOutOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const sidebarRef = useRef(null);
  const menuRef = useRef(null);
  const logoutBtnRef = useRef(null);

  const user = marketingAuth.currentUser;
  const userName = user?.name || user?.username || 'Marketing Admin';

  const activePage =
    navigation.flatMap((group) => group.items).find((item) => location.pathname === item.path)?.label ||
    'Marketing Team';

  useEffect(() => {
    if (!isSidebarOpen) return;
    const sidebar = sidebarRef.current;
    const menuButton = menuRef.current;
    sidebar.querySelector('button, a')?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsSidebarOpen(false);
      if (event.key === 'Tab') {
        const items = [...sidebar.querySelectorAll('a, button')].filter((item) => item.getClientRects().length);
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const media = window.matchMedia('(min-width: 901px)');
    const onResize = () => {
      if (media.matches) setIsSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onResize);
      menuButton?.focus();
    };
  }, [isSidebarOpen]);

  const requestLogout = () => {
    setLogoutError('');
    setIsSidebarOpen(false);
    setIsSignOutOpen(true);
  };

  const cancelLogout = () => {
    if (isSigningOut) return;
    setIsSignOutOpen(false);
    setLogoutError('');
    setTimeout(() => logoutBtnRef.current?.focus(), 0);
  };

  const handleLogout = async () => {
    setIsSigningOut(true);
    setLogoutError('');
    try {
      await marketingAuth.signOut();
    } catch {
      setLogoutError('Could not sign out. Please try again.');
      setIsSigningOut(false);
    }
  };

  return (
    <div className="admin-layout">
      <a className="admin-skip-link" href="#marketing-content">
        Skip to content
      </a>
      {isSidebarOpen && (
        <div className="admin-sidebar-overlay" onClick={() => setIsSidebarOpen(false)} aria-hidden="true" />
      )}
      <aside
        id="marketing-navigation"
        ref={sidebarRef}
        className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}
        aria-label="Marketing navigation"
        role={isSidebarOpen ? 'dialog' : undefined}
        aria-modal={isSidebarOpen || undefined}
        inert={isSignOutOpen ? true : undefined}
      >
        <Link
          to="/"
          className="admin-brand"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Qin marketing panel"
        >
          <img className="admin-brand-logo" src="/logo-icon.png" alt="QIN" />
          <span className="admin-brand-name">
            Rooms<span>MARKETING PANEL</span>
          </span>
        </Link>
        <button
          className="admin-sidebar-close admin-icon-button"
          aria-label="Close navigation"
          onClick={() => setIsSidebarOpen(false)}
        >
          <X size={20} />
        </button>
        <div className="admin-workspace-badge">
          <ShieldCheck size={17} />
          <span>Marketing workspace</span>
        </div>
        <nav className="admin-nav">
          {navigation.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p className="admin-nav-label">{group.label}</p>
              {group.items.map((item) => {
                const { path, label, icon: NavIcon } = item;
                const isActive = location.pathname === path || location.pathname === '/marketing';
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`admin-nav-link ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <NavIcon size={19} strokeWidth={1.7} />
                    <span>{label}</span>
                    {isActive && <span className="admin-active-dot" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <div className="admin-access-note">
            <ShieldCheck size={17} />
            <div>
              Marketing Panel<span>marketing.qinrooms.com</span>
            </div>
          </div>
          <button ref={logoutBtnRef} onClick={requestLogout} className="admin-logout">
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main" inert={isSidebarOpen || isSignOutOpen ? true : undefined}>
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <button
              ref={menuRef}
              className="admin-menu-toggle admin-icon-button"
              aria-label="Open navigation"
              aria-expanded={isSidebarOpen}
              aria-controls="marketing-navigation"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span className="admin-breadcrumb-root">Workspace</span>
            <ChevronRight size={14} className="admin-breadcrumb-root" />
            <strong>{activePage}</strong>
          </div>
          <div className="admin-profile">
            <span className="admin-profile-avatar">{userName.slice(0, 1).toUpperCase()}</span>
            <div>
              <span className="admin-profile-name">{userName}</span>
              <span className="admin-profile-role">Marketing administrator</span>
            </div>
          </div>
        </header>
        <main id="marketing-content" className="admin-outlet" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <SignOutConfirmModal
        isOpen={isSignOutOpen}
        userName={userName}
        portalName="Marketing Panel"
        isSubmitting={isSigningOut}
        error={logoutError}
        onCancel={cancelLogout}
        onConfirm={handleLogout}
      />
    </div>
  );
}
