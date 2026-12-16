import { Link, useLocation } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { useDarkMode } from '../context/DarkModeContext';

const navLinks = [
  { label: 'Home', path: '/', icon: HomeIcon },
  { label: 'Projects', path: '/projects', icon: ProjectsIcon },
  { label: 'Services', path: '/services', icon: ServicesIcon },
  { label: 'About', path: '/about', icon: AboutIcon },
  { label: 'Contact', path: '/contact', icon: ContactIcon },
];

function HomeIcon({ active }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      {active && <path d="M9 22V12h6v10" />}
    </svg>
  );
}

function ProjectsIcon({ active }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  );
}

function ServicesIcon({ active }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function AboutIcon({ active }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ContactIcon({ active }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function ThemeToggle({ isDarkMode, onToggle, compact = false }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors ${
        compact ? 'min-w-[44px] min-h-[44px]' : 'h-[34px] px-3 text-xs font-semibold'
      }`}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
    >
      {isDarkMode ? (
        <Motion.svg
          key="moon"
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </Motion.svg>
      ) : (
        <Motion.svg
          key="sun"
          initial={{ rotate: 90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="w-3.5 h-3.5"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
        </Motion.svg>
      )}
      {!compact && <span>{isDarkMode ? 'Dark' : 'Light'}</span>}
    </button>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <>
      <header className="hidden md:block fixed top-4 left-0 right-0 z-50 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between h-[54px] px-5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)]">
          <Link
            to="/"
            className="text-sm font-semibold text-[var(--color-text)] hover:text-[var(--color-accent-text)] transition-colors"
          >
            Rizki Aditiya
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {navLinks.map(({ label, path }) => {
              const isActive = pathname === path || (path !== '/' && pathname.startsWith(path));
              return (
                <Link
                  key={path}
                  to={path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] transition-colors ${
                    isActive
                      ? 'text-[#F4F5EA] font-semibold'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-text)] font-normal'
                  }`}
                >
                  {isActive && (
                    <Motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-[#4B5320] -z-10"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  {label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--color-surface)] border-t border-[var(--color-border)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 4px)' }}
      >
        <div className="flex items-center justify-around h-16 px-1">
          {navLinks.map(({ label, path, icon }) => {
            const isActive = pathname === path || (path !== '/' && pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] px-2 py-1 rounded-md transition-colors ${
                  isActive
                    ? 'text-[var(--color-accent-text)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {icon({ active: isActive })}
                <span className="text-[11px] font-semibold leading-none">{label}</span>
              </Link>
            );
          })}

          <div className="flex items-center justify-center min-w-[44px]">
            <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} compact />
          </div>
        </div>
      </nav>

      <div className="md:hidden h-16" />
    </>
  );
}
