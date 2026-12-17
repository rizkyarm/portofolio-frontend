import { useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Search, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { useChReveal } from '../hooks/useReveal';
import { getFileUrl } from '../utils/media';
import ImageCarousel from '../components/shared/ImageCarousel';

const filterTabs = [
  { key: 'all', label: 'All' },
  { key: 'website', label: 'Websites' },
  { key: 'android', label: 'Android Apps' },
  { key: 'video', label: 'Video' },
  { key: 'design', label: 'Design' },
];

function ProjectItem({ project }) {
  const allImages = [
    project.thumbnail,
    ...(project.images || []).map((img) =>
      getFileUrl(typeof img === 'string' ? img : img.url)
    ),
  ].filter(Boolean);

  return (
    <Link
      to={`/projects/${project.slug || project.id}`}
      className="group block rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-border-strong)] overflow-hidden transition-colors"
    >
      <div className="aspect-[16/10] bg-[var(--color-bg)] border-b border-[var(--color-border)] overflow-hidden">
        {allImages.length > 0 ? (
          <ImageCarousel
            images={allImages}
            alt={project.title}
            className="w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-[var(--color-muted)]">
            No preview image
          </div>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent-text)]">
            {project.category || 'Project'}
          </span>
          {project.is_featured && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              Featured
            </span>
          )}
        </div>

        <h2 className="wf-serif text-2xl text-[var(--color-text)] group-hover:text-[var(--color-accent-text)] transition-colors line-clamp-1 mb-2">
          {project.title}
        </h2>

        <p className="text-sm text-[var(--color-muted)] leading-relaxed line-clamp-2 mb-3">
          {project.short_description || project.description}
        </p>

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <p className="text-xs font-medium text-[var(--color-muted)]">
            {project.tags.slice(0, 3).join(' · ')}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function Projects() {
  const pageRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const validCat = filterTabs.some((t) => t.key === initialCat) ? initialCat : 'all';

  const {
    data: projects = [],
    loading,
    error,
    fromCache,
    refetch,
  } = useApiCache('/projects', {
    initialValue: [],
    transform: (res) => {
      const data = res.data?.data || res.data || [];
      return (Array.isArray(data) ? data : []).map((p) => ({
        ...p,
        thumbnail: getFileUrl(p.thumbnail),
      }));
    },
  });

  const [activeFilter, setActiveFilter] = useState(validCat);
  const [searchQuery, setSearchQuery] = useState('');

  useChReveal(pageRef, `${activeFilter}-${loading}`);

  const handleCategoryChange = (key) => {
    setActiveFilter(key);
    const next = new URLSearchParams(searchParams);
    if (key === 'all') {
      next.delete('category');
    } else {
      next.set('category', key);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = projects.filter((p) => {
    const matchCategory = activeFilter === 'all' || p.category === activeFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchSearch =
      !query ||
      p.title?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  const resetFilters = () => {
    handleCategoryChange('all');
    setSearchQuery('');
  };

  return (
    <div ref={pageRef} className="min-h-screen text-[var(--color-text)]">
      <SEO
        title="Projects"
        description="Explore the portfolio projects of Rizki Aditiya Ramadan: web development, Android apps, video production, and design projects at rizkiaditiyar.vercel.app."
        path="/projects"
      />

      {(fromCache || error) && !loading && (
        <div role="status" className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {error ? 'Backend unreachable. Could not refresh projects.' : 'Showing cached projects.'}
            </span>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Retry sync
            </button>
          </div>
        </div>
      )}

      <section className="relative border-b border-[var(--color-border)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="wf-rv relative z-10 max-w-6xl mx-auto px-6 lg:px-10 pt-14 pb-12">
          <p className="wf-label mb-4">
            <b>01</b> Archive
          </p>
          <h1 className="wf-h2 text-[var(--color-text)] mb-4">
            Projects.
          </h1>
          <p className="text-base text-[var(--color-muted)] max-w-[48ch] leading-relaxed">
            Selected work across web development, Android applications, video production, and UI/UX design.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-10 py-10 lg:py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {filterTabs.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(tab.key)}
                  className={`min-h-[44px] md:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-fg)] border-[var(--color-accent)]'
                      : 'bg-transparent text-[var(--color-muted)] border-[var(--color-border)] hover:text-[var(--color-text)] hover:border-current'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <Search
              size={15}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] md:min-h-[38px] pl-10 pr-4 py-2 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-muted)]"
            />
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)] mb-6">
          Showing <span className="text-[var(--color-text)]">{filtered.length}</span>{' '}
          project{filtered.length !== 1 ? 's' : ''}
        </p>

        {loading ? (
          <div role="status" className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">Loading projects...</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] h-80 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : filtered.length > 0 ? (
          <AnimatePresence mode="wait">
            <Motion.div
              key={activeFilter}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((project) => (
                <ProjectItem key={project.id} project={project} />
              ))}
            </Motion.div>
          </AnimatePresence>
        ) : (
          <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-12 text-center">
            <h2 className="wf-serif text-2xl text-[var(--color-text)] mb-2">
              No projects found
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-6">
              {error
                ? 'Unable to load projects from the backend.'
                : 'Try adjusting your category filter or search query.'}
            </p>
            {activeFilter !== 'all' || searchQuery ? (
              <button
                type="button"
                onClick={resetFilters}
                className="wf-pill-ink text-xs"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={refetch}
                className="wf-pill-ink text-xs"
              >
                Retry sync
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
