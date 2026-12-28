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
    <footer className="wf-dusk relative overflow-hidden border-t border-white/10">
      <div
        className="relative z-10 py-16"
        style={{ paddingInline: 'var(--side)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--line-cream)]">
          <div className="md:col-span-5">
            <p className="wf-label text-[#D4AD4C] mb-4">
              <b>04</b> Studio
            </p>
            <p className="wf-serif text-3xl text-[#EBE7E0]">
              {profile?.name || 'Rizki Aditiya Ramadan'}
            </p>
            <p className="text-sm text-[var(--dim)] mt-2 max-w-sm">
              {profile?.location || 'Bandar Lampung, Indonesia'} · Creative Developer &amp; Digital Creator
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D4AD4C] mb-4">
              Explore
            </p>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-y-2.5 gap-x-6">
              {routeLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-sm text-[#EBE7E0]/80 hover:text-[#EBE7E0] transition-colors py-0.5"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="md:col-span-3 md:flex md:justify-end md:items-start">
            <button
              type="button"
              onClick={scrollToTop}
              className="wf-pill"
            >
              Back to top
              <svg className="wf-ico wf-ico-up" aria-hidden="true">
                <use href="#i-arrow" />
              </svg>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--dim)]">
          <span>© {year} {profile?.name || 'Rizki Aditiya Ramadan'}</span>
          <span>Web · Android · UI/UX</span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative pointer-events-none select-none pt-4 -mb-4 sm:-mb-7 overflow-hidden"
      >
        <p className="wf-serif text-center whitespace-nowrap text-[14vw] leading-[0.82] tracking-[-0.03em] text-[#EBE7E0]/10">
          Rizki Aditiya
        </p>
      </div>
    </footer>
  );
}
