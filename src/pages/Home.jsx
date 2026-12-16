import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Download, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { getFileUrl } from '../utils/media';

const categories = [
  { key: 'all', label: 'All' },
  { key: 'website', label: 'Website' },
  { key: 'android', label: 'Android' },
  { key: 'video', label: 'Video' },
  { key: 'design', label: 'Design' },
];

function groupSkillsByCategory(skills) {
  const groups = {};
  for (const skill of skills) {
    const key = skill.category || 'General';
    if (!groups[key]) groups[key] = [];
    groups[key].push(skill.name);
  }
  return Object.entries(groups);
}

export default function Home() {
  const {
    data: projects = [],
    loading: projLoading,
    error: projError,
    fromCache: projCache,
    refetch: refetchProjects,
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

  const {
    data: skills = [],
    loading: skillLoading,
    fromCache: skillCache,
  } = useApiCache('/skills', { initialValue: [] });

  const {
    data: services = [],
    loading: svcLoading,
    fromCache: svcCache,
  } = useApiCache('/services', { initialValue: [] });

  const {
    data: profile,
    loading: profLoading,
    fromCache: profCache,
  } = useApiCache('/profile', {
    transform: (res) => {
      const raw = res.data?.data || res.data;
      if (!raw) return null;
      if (raw.stats && typeof raw.stats === 'string') {
        try {
          raw.stats = JSON.parse(raw.stats);
        } catch {
          // Keep raw string when backend sends non-JSON stats
        }
      }
      if (raw.avatar) raw.avatar = getFileUrl(raw.avatar);
      if (raw.cv_url) raw.cv_url = getFileUrl(raw.cv_url);
      return raw;
    },
    initialValue: null,
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');

  const loading = projLoading || skillLoading || svcLoading || profLoading;
  const offline = projCache || skillCache || svcCache || profCache;
  const allOffline = offline && !loading;

  const filteredProjects = activeCategory === 'all'
    ? projects
    : projects.filter((p) => p.category === activeCategory);

  const leadProject = filteredProjects[0] || null;
  const secondaryProjects = filteredProjects.slice(1, 3);

  const avatarUrl = profile?.avatar || '';
  const showAvatarImage = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;
  const groupedSkills = groupSkillsByCategory(skills);
  const coreStack = skills.length > 0
    ? skills.slice(0, 3).map((s) => s.name).join(', ')
    : 'React, NestJS, Kotlin';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title="Portfolio"
        description="Portfolio of Rizki Aditiya Ramadan: Creative Developer and Digital Creator at rizkiaditiyar.vercel.app. Specializing in Web Development, Android Apps, Video Production, and UI/UX Design."
        path="/"
      />

      {(allOffline || projError) && (
        <div
          role="status"
          className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-2.5"
        >
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {projError
                ? 'Backend unreachable. Unable to load latest portfolio data.'
                : 'Showing cached data while offline.'}
            </span>
            <button
              type="button"
              onClick={refetchProjects}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Retry sync
            </button>
          </div>
        </div>
      )}

      {/* Hero: Giant Backdrop Display + 3-Zone Editorial Split */}
      <section className="max-w-5xl mx-auto px-6 pt-4 pb-10">
        <div className="relative">
          <p
            aria-hidden="true"
            className="font-display uppercase leading-[0.86] tracking-tight select-none text-[18vw] sm:text-[138px] md:text-[176px] lg:text-[212px] text-center bg-gradient-to-b from-[#4B5320] to-[#8E9858] dark:from-[#7F8C3C] dark:to-[#333B17] bg-clip-text text-transparent"
          >
            PORTFOLIO
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end -mt-6 sm:-mt-12 md:-mt-16 relative z-10 pb-8 border-b border-[var(--color-border)]">
            {/* Left Identity & Primary CTA */}
            <Motion.div
              className="lg:col-span-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-display uppercase text-5xl sm:text-6xl leading-[0.94] tracking-tight text-[var(--color-text)] mb-3">
                RIZKI
                <br />
                ADITIYA
              </h1>
              <p className="text-base font-semibold text-[var(--color-accent-text)] mb-2">
                Creative Developer &amp; Digital Creator
              </p>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed mb-6 max-w-xs">
                {profile?.bio || 'Web apps, Android apps, and interfaces.'}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  View projects
                </Link>
                {profile?.cv_url && (
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors"
                  >
                    <Download size={14} aria-hidden="true" />
                    CV
                  </a>
                )}
              </div>
            </Motion.div>

            {/* Center: Profile Image from Backend */}
            <Motion.div
              className="lg:col-span-5 flex justify-center"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              {profLoading ? (
                <div
                  className="w-64 sm:w-72 h-72 sm:h-80 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse"
                  aria-label="Loading profile photo"
                />
              ) : showAvatarImage ? (
                <img
                  src={avatarUrl}
                  alt={profile?.name || 'Rizki Aditiya Ramadan'}
                  onError={() => setFailedAvatarUrl(avatarUrl)}
                  className="w-64 sm:w-72 h-72 sm:h-80 object-cover object-top rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ) : (
                <div
                  className="w-64 sm:w-72 h-72 sm:h-80 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center"
                  aria-label="Profile photo unavailable"
                >
                  <svg className="w-28 h-28 text-[#C3C8AA] dark:text-[#2B3220]" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true">
                    <circle cx="60" cy="40" r="22" />
                    <path d="M20 112c2-24 18-38 40-38s38 14 40 38H20z" />
                  </svg>
                </div>
              )}
            </Motion.div>

            {/* Right: Metadata Ledger */}
            <Motion.dl
              className="lg:col-span-3 divide-y divide-[var(--color-border)] text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.24, delay: 0.14, ease: 'easeOut' }}
            >
              <div className="pb-3">
                <dt className="text-xs text-[var(--color-muted)]">Based in</dt>
                <dd className="text-[15px] font-semibold text-[var(--color-text)] mt-0.5">
                  {profile?.location || 'Bandar Lampung'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-[var(--color-muted)]">Degree</dt>
                <dd className="text-[15px] font-semibold text-[var(--color-text)] mt-0.5">
                  {profile?.degree || profile?.education || 'S1 Teknik Informatika'}
                </dd>
              </div>
              <div className="pt-3">
                <dt className="text-xs text-[var(--color-muted)]">Core stack</dt>
                <dd className="text-[15px] font-semibold text-[var(--color-text)] mt-0.5">
                  {coreStack}
                </dd>
              </div>
            </Motion.dl>
          </div>
        </div>
      </section>

      {/* Selected Projects: Asymmetric 7/5 Split */}
      <section className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-[var(--color-text)]">
            Selected projects
          </h2>
          <Link
            to="/projects"
            className="text-sm font-semibold text-[var(--color-accent-text)] hover:underline min-h-[44px] sm:min-h-0 inline-flex items-center"
          >
            View all projects
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6" role="group" aria-label="Filter projects by category">
          {categories.map((cat) => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat.key)}
                className={`min-h-[44px] md:min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                  active
                    ? 'bg-[#4B5320] text-[#F4F5EA] border-[#4B5320]'
                    : 'bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-border)] hover:text-[var(--color-text)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {projLoading ? (
          <div role="status" className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">Loading projects...</p>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-72 rounded bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
              <div className="lg:col-span-5 space-y-6">
                <div className="h-32 rounded bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
                <div className="h-32 rounded bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
              </div>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded bg-[var(--color-surface)] border border-[var(--color-border)] p-10 text-center">
            <p className="text-base font-semibold text-[var(--color-text)] mb-2">
              No projects found in this category.
            </p>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              {projError
                ? 'Could not reach the backend API. Try syncing again.'
                : 'Reset the category filter to view all available projects.'}
            </p>
            {activeCategory !== 'all' ? (
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
              >
                Show All Projects
              </button>
            ) : (
              <button
                type="button"
                onClick={refetchProjects}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
              >
                Retry Sync
              </button>
            )}
          </div>
        ) : (
          <AnimatePresence mode="wait">
          <Motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {leadProject && (
              <Link
                to={`/projects/${leadProject.slug || leadProject.id}`}
                className="lg:col-span-7 group block"
              >
                <div className="aspect-[16/10] w-full rounded bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden mb-3">
                  {leadProject.thumbnail ? (
                    <img
                      src={leadProject.thumbnail}
                      alt={leadProject.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[var(--color-muted)]">
                      Screenshot proyek
                    </div>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-[var(--color-text)] group-hover:text-[var(--color-accent-text)] transition-colors">
                  {leadProject.title}
                </h3>
                <p className="text-sm text-[var(--color-muted)] mt-1 line-clamp-2">
                  {leadProject.category ? `${leadProject.category}. ` : ''}
                  {leadProject.short_description || leadProject.description}
                </p>
              </Link>
            )}

            {secondaryProjects.length > 0 && (
              <div className="lg:col-span-5 flex flex-col gap-6">
                {secondaryProjects.map((project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.slug || project.id}`}
                    className="group block"
                  >
                    <div className="h-32 w-full rounded bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden mb-2.5">
                      {project.thumbnail ? (
                        <img
                          src={project.thumbnail}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[var(--color-muted)]">
                          Screenshot proyek
                        </div>
                      )}
                    </div>
                    <h3 className="text-[15px] font-semibold text-[var(--color-text)] group-hover:text-[var(--color-accent-text)] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5 line-clamp-2">
                      {project.category ? `${project.category}. ` : ''}
                      {project.short_description || project.description}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Motion.div>
          </AnimatePresence>
        )}
      </section>

      {/* Split Band: Skills (Ground) | Services (Olive #4B5320 Block) */}
      <section className="border-t border-[var(--color-border)] mt-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 px-6 py-10">
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-[var(--color-text)] mb-6">
              Skills
            </h2>

            {skillLoading ? (
              <p role="status" className="text-sm text-[var(--color-muted)]">
                Loading skills...
              </p>
            ) : groupedSkills.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">
                Skills data is currently unavailable.
              </p>
            ) : (
              <div className="space-y-5">
                {groupedSkills.map(([categoryName, names]) => (
                  <div key={categoryName}>
                    <h3 className="text-sm font-semibold text-[var(--color-text)]">
                      {categoryName}
                    </h3>
                    <p className="text-sm text-[var(--color-muted)] mt-0.5">
                      {names.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-[#4B5320] text-[#F4F5EA] px-6 sm:px-8 py-10">
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-[#F4F5EA] mb-6">
              Services
            </h2>

            {svcLoading ? (
              <p role="status" className="text-sm text-[#E0E4CB]">
                Loading services...
              </p>
            ) : services.length === 0 ? (
              <p className="text-sm text-[#E0E4CB]">
                Services data is currently unavailable.
              </p>
            ) : (
              <div className="divide-y divide-[#747D45]">
                {services.map((service) => (
                  <div key={service.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-[#F4F5EA]">
                        {service.title}
                      </h3>
                      {service.price_range && (
                        <span className="text-sm font-semibold text-[#F4F5EA]">
                          {service.price_range}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#E0E4CB] mt-1">
                      {service.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Closing CTA Band */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display uppercase text-4xl sm:text-5xl tracking-tight text-[var(--color-text)] mb-2">
              LET&apos;S WORK TOGETHER
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-6">
              Tell me what you need built.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Email me
            </Link>
          </div>

          <dl className="lg:col-span-5 divide-y divide-[var(--color-border)] text-sm">
            <div className="pb-3">
              <dt className="text-xs text-[var(--color-muted)]">Email</dt>
              <dd className="text-[15px] font-semibold text-[var(--color-text)] mt-0.5">
                {profile?.email || 'Contact via /contact'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-[var(--color-muted)]">Location</dt>
              <dd className="text-[15px] font-semibold text-[var(--color-text)] mt-0.5">
                {profile?.location || 'Bandar Lampung, Indonesia'}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
