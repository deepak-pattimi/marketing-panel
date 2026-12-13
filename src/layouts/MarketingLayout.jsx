import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Briefcase, ChevronRight, Menu, ShieldCheck, X } from 'lucide-react';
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
  const sidebarRef = useRef(null);
  const menuRef = useRef(null);

  const activePage =
    navigation.flatMap((group) => group.items).find((item) => location.pathname === item.path)?.label ||
    'Marketing';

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
        </div>
      </aside>
      <div className="admin-main" inert={isSidebarOpen ? true : undefined}>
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
            <span className="admin-profile-avatar">M</span>
            <div>
              <span className="admin-profile-name">Marketing Panel</span>
              <span className="admin-profile-role">Qin Rooms</span>
            </div>
          </div>
        </header>
        <main id="marketing-content" className="admin-outlet" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
