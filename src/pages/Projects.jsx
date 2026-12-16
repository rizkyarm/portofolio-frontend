import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Search, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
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
      className="group block rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] overflow-hidden transition-colors"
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

      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)]">
            {project.category || 'Project'}
          </span>
          {project.is_featured && (
            <span className="text-[11px] font-semibold text-[var(--color-muted)]">
              Featured
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-[var(--color-text)] group-hover:text-[var(--color-accent-text)] transition-colors line-clamp-1 mb-1.5">
          {project.title}
        </h3>

        <p className="text-sm text-[var(--color-muted)] leading-relaxed line-clamp-2 mb-3">
          {project.short_description || project.description}
        </p>

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <p className="text-xs text-[var(--color-muted)]">
            {project.tags.slice(0, 3).join(' · ')}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function Projects() {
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

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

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
    setActiveFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title="Projects"
        description="Explore the portfolio projects of Rizki Aditiya Ramadan: web development, Android apps, video production, and design projects at rizkiaditiyar.vercel.app."
        path="/projects"
      />

      {(fromCache || error) && !loading && (
        <div role="status" className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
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

      <section className="max-w-5xl mx-auto px-6 pt-10 pb-8 border-b border-[var(--color-border)]">
        <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-2">
          Archive
        </p>
        <h1 className="font-display uppercase text-5xl sm:text-6xl tracking-tight text-[var(--color-text)] mb-3">
          PROJECTS
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-2xl leading-relaxed">
          Selected work across web development, Android applications, video production, and UI/UX design.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {filterTabs.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`min-h-[44px] md:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#4B5320] text-[#F4F5EA] border-[#4B5320]'
                      : 'bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-border)] hover:text-[var(--color-text)]'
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
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] md:min-h-[38px] pl-9 pr-4 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-muted)]"
            />
          </div>
        </div>

        <p className="text-xs text-[var(--color-muted)] mb-6">
          Showing <span className="font-semibold text-[var(--color-text)]">{filtered.length}</span>{' '}
          project{filtered.length !== 1 ? 's' : ''}
        </p>

        {loading ? (
          <div role="status" className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">Loading projects...</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="rounded-lg h-80 bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse"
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
          <div className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-12 text-center">
            <h2 className="text-lg font-semibold text-[var(--color-text)] mb-2">
              No projects found
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              {error
                ? 'Unable to load projects from the backend.'
                : 'Try adjusting your category filter or search query.'}
            </p>
            {activeFilter !== 'all' || searchQuery ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={refetch}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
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
