import { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FolderOpen, Wrench, Star,
  MessageSquare, User, LogOut, Menu, X,
  ChevronRight, ExternalLink, Settings,
  ChevronDown, Moon, Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import PageTransition from '../components/animations/PageTransition';

const navGroups = [
  {
    label: 'Main',
    items: [
      { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    ],
  },
  {
    label: 'Content',
    items: [
      { path: '/admin/projects', icon: FolderOpen, label: 'Projects' },
      { path: '/admin/skills', icon: Star, label: 'Skills' },
      { path: '/admin/services', icon: Wrench, label: 'Services' },
      { path: '/admin/messages', icon: MessageSquare, label: 'Messages' },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/admin/profile', icon: User, label: 'Profile' },
    ],
  },
];

function NavItem({ item, collapsed, onClick }) {
  const { pathname } = useLocation();
  const isActive = item.exact
    ? pathname === item.path
    : pathname.startsWith(item.path);

  return (
    <Link
      to={item.path}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
      className={`flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium transition-colors relative ${
        isActive
          ? 'bg-[#EBE7E0] text-[#141917] font-semibold'
          : 'text-[#EBE7E0]/70 hover:bg-white/10 hover:text-[#EBE7E0]'
      }`}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute left-1 top-2.5 bottom-2.5 w-1 rounded-full bg-[#7C5D14]"
        />
      )}
      <item.icon size={17} className="flex-shrink-0 ml-1" aria-hidden="true" />
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
    </Link>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const mobileMenuBtnRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          mobileMenuBtnRef.current?.focus();
        }
        if (showUserMenu) setShowUserMenu(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, showUserMenu]);

  useEffect(() => {
    function handleClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const pageTitle = (() => {
    if (pathname === '/admin') return 'Dashboard';
    if (pathname.includes('projects')) return 'Projects';
    if (pathname.includes('skills')) return 'Skills';
    if (pathname.includes('services')) return 'Services';
    if (pathname.includes('messages')) return 'Messages';
    if (pathname.includes('profile')) return 'Profile';
    return 'Admin';
  })();

  const sidebarW = collapsed ? 'w-[72px]' : 'w-60';

  return (
    <div className="wf h-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)] flex">
      <svg className="wf-sprite" aria-hidden="true" focusable="false">
        <symbol id="i-arrow" viewBox="0 0 20 20">
          <path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" />
        </symbol>
        <symbol id="i-arrow-ne" viewBox="0 0 20 20">
          <path d="M5.5 14.5l9-9M7.5 5.5h7v7" />
        </symbol>
      </svg>
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        aria-label="Admin sidebar"
        className={`fixed top-0 left-0 h-full z-50 flex flex-col bg-[#141917] text-[#EBE7E0] border-r border-white/10 transition-all duration-300
          ${sidebarW}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto`}
      >
        <div className={`flex items-center h-16 px-4 border-b border-white/10 flex-shrink-0 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <Link to="/" className="wf-serif text-xl text-[#EBE7E0]">
              Rizki <span className="text-[#D4AD4C]">Admin</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 items-center justify-center text-[#EBE7E0] transition-colors flex-shrink-0"
          >
            <ChevronRight
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`}
            />
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              mobileMenuBtnRef.current?.focus();
            }}
            aria-label="Close navigation menu"
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-[#EBE7E0]/80 hover:text-[#EBE7E0]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto overflow-x-hidden py-5 px-2.5 flex flex-col gap-6">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="text-[11px] font-bold text-[#D4AD4C] uppercase tracking-[0.14em] px-3 mb-2">
                  {group.label}
                </div>
              )}
              <div className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <NavItem
                    key={item.path}
                    item={item}
                    collapsed={collapsed}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 p-2.5 flex-shrink-0">
          {!collapsed ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={showUserMenu}
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-xl hover:bg-white/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#D4AD4C] flex items-center justify-center wf-serif text-[#141917] text-sm flex-shrink-0">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-[#EBE7E0] text-xs font-semibold truncate">
                    {user?.name || 'Admin'}
                  </div>
                  <div className="text-[#9BA6A0] text-[11px] truncate">
                    {user?.email || ''}
                  </div>
                </div>
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={`text-[#9BA6A0] transition-transform ${showUserMenu ? 'rotate-180' : ''}`}
                />
              </button>

              {showUserMenu && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#1D2421] border border-white/15 rounded-xl overflow-hidden shadow-xl">
                  <Link
                    to="/admin/profile"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[#EBE7E0] hover:bg-white/10 text-xs font-medium transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <Settings size={13} aria-hidden="true" />
                    Profile Settings
                  </Link>
                  <Link
                    to="/"
                    target="_blank"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[#EBE7E0] hover:bg-white/10 text-xs font-medium transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    View Live Site
                  </Link>
                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[#D4AD4C] hover:bg-white/10 text-xs font-medium transition-colors"
                  >
                    {isDarkMode ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
                    {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                  </button>
                  <div className="border-t border-white/10" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-400 hover:bg-red-500/15 text-xs font-medium transition-colors"
                  >
                    <LogOut size={13} aria-hidden="true" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              className="w-full min-h-[44px] flex items-center justify-center text-[#9BA6A0] hover:text-red-400 transition-colors"
            >
              <LogOut size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center px-4 md:px-6 gap-4 flex-shrink-0 z-30">
          <button
            ref={mobileMenuBtnRef}
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--color-text)] hover:bg-[var(--color-bg)] transition-colors"
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline text-[var(--color-muted)]">Admin</span>
            <span className="hidden sm:inline text-[var(--color-border-strong)]">/</span>
            <span className="wf-serif text-xl text-[var(--color-text)]">{pageTitle}</span>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[44px] min-h-[38px] px-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--color-border-strong)] text-xs font-semibold text-[var(--color-text)] hover:border-current transition-colors"
            >
              {isDarkMode ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
              <span className="hidden sm:inline">{isDarkMode ? 'Day' : 'Night'}</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 min-h-[38px] text-xs font-semibold text-[var(--color-text)] border border-[var(--color-border-strong)] rounded-full hover:border-current transition-colors"
            >
              <ExternalLink size={12} aria-hidden="true" />
              View Site
            </a>

            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-[var(--color-accent)] flex items-center justify-center wf-serif text-[var(--color-accent-fg)] text-sm"
            >
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto bg-[var(--color-bg)]">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
