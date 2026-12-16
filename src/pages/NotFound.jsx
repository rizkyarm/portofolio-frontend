import { Link } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';
import SEO from '../components/shared/SEO';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-[var(--color-bg)] text-[var(--color-text)] flex items-center justify-center px-6">
      <SEO
        title="404 - Page Not Found"
        description="The page you're looking for doesn't exist or has been moved."
        path="/404"
      />

      <div className="max-w-lg w-full text-center">
        <p className="font-display text-[9rem] sm:text-[11rem] leading-none tracking-tight text-[var(--color-accent-text)] select-none">
          404
        </p>
        <h1 className="font-display uppercase text-3xl sm:text-4xl text-[var(--color-text)] mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-[var(--color-muted)] mb-8 leading-relaxed">
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Home size={16} aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors"
          >
            <Search size={16} aria-hidden="true" />
            Explore Projects
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 mt-8 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-text)] min-h-[44px]"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Go back
        </button>
      </div>
    </div>
  );
}
