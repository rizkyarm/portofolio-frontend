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
        <p className="wf-serif text-[8rem] sm:text-[10rem] leading-none text-[var(--color-accent-text)] select-none">
          404
        </p>
        <h1 className="wf-h2 text-[var(--color-text)] mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-[var(--color-muted)] mb-8 leading-relaxed">
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="wf-pill-ink w-full sm:w-auto">
            <Home size={16} aria-hidden="true" />
            Back to Home
          </Link>
          <Link to="/projects" className="wf-pill-line w-full sm:w-auto">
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
