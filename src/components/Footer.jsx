import { Link } from 'react-router-dom';
import useApiCache from '../hooks/useApiCache';

const routeLinks = [
  { label: 'Projects', path: '/projects' },
  { label: 'Services', path: '/services' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  const { data: profile = null } = useApiCache('/profile', {
    transform: (res) => res.data?.data || res.data || null,
    initialValue: null,
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-xs text-[var(--color-muted)]">
          © {year} {profile?.name || 'Rizki Aditiya Ramadan'}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            {routeLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors py-1"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={scrollToTop}
            className="text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors py-1"
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
