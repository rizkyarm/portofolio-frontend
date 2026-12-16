import { useState, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ExternalLink,
  Play,
  CheckCircle,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import SEO from '../components/shared/SEO';
import ImageCarousel from '../components/shared/ImageCarousel';
import Lightbox from '../components/shared/Lightbox';
import useApiCache from '../hooks/useApiCache';
import { getFileUrl, transformProjectMedia } from '../utils/media';

const categoryLabels = {
  website: 'Website Project',
  android: 'Android App Project',
  video: 'Video Editing Project',
  design: 'Design Project',
};

const tabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'features', label: 'Features' },
  { key: 'stack', label: 'Tech Stack' },
];

function SkeletonLoader() {
  return (
    <div role="status" className="max-w-5xl mx-auto px-6 py-12 space-y-6">
      <p className="text-xs text-[var(--color-muted)]">Loading project details...</p>
      <div className="h-64 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
      <div className="h-8 w-2/3 rounded bg-[var(--color-surface)] animate-pulse" />
      <div className="h-24 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { data: project, loading: detailLoading } = useApiCache(`/projects/${slug}`, {
    transform: (res) => {
      const raw = res.data?.data || res.data;
      return raw ? transformProjectMedia(raw) : null;
    },
    initialValue: null,
  });

  const { data: allProjects = [], loading: listLoading } = useApiCache('/projects', {
    initialValue: [],
    transform: (res) => {
      const data = res.data?.data || res.data || [];
      return (Array.isArray(data) ? data : []).map((p) => ({
        ...p,
        thumbnail: getFileUrl(p.thumbnail),
      }));
    },
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [lightbox, setLightbox] = useState(null);
  const tabRef = useRef(null);

  const loading = detailLoading || listLoading;
  const otherProjects = project
    ? allProjects.filter((p) => p.id !== project.id).slice(0, 3)
    : [];

  const heroGallery = useMemo(() => {
    if (!project) return [];
    const gallery = [];
    if (project.thumbnail) gallery.push(project.thumbnail);
    if (project.images?.length) gallery.push(...project.images);
    return gallery;
  }, [project]);

  const scrollToTab = () => {
    tabRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) return <SkeletonLoader />;

  if (!project) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center">
        <h1 className="font-display uppercase text-4xl text-[var(--color-text)] mb-3">
          Project Not Found
        </h1>
        <p className="text-sm text-[var(--color-muted)] mb-6">
          Project dengan slug &ldquo;{slug}&rdquo; tidak ditemukan atau telah dihapus.
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const features = project.features || [];
  const techStack = project.tech_stack || [];
  const tags = project.tags || [];
  const images = project.images || [];
  const catLabel = categoryLabels[project.category] || 'Project';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title={project.title}
        description={project.short_description || project.description?.substring(0, 160)}
        path={`/projects/${project.slug}`}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.short_description || project.description?.substring(0, 160),
          url: `${import.meta.env.VITE_SITE_URL || 'https://rizkiaditiyar.vercel.app'}/projects/${project.slug}`,
          image: project.thumbnail || undefined,
          keywords: tags.join(', '),
          dateCreated: project.created_at || undefined,
          about: {
            '@type': 'Person',
            name: 'Rizki Aditiya Ramadan',
          },
        }}
      />

      {/* Sticky Sub-navigation */}
      <div className="sticky top-0 md:top-20 z-30 bg-[var(--color-surface)] border-y border-[var(--color-border)]">
        <div className="max-w-5xl mx-auto px-6 h-12 flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-text)] min-h-[36px]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back
          </button>

          <div className="w-px h-4 bg-[var(--color-border)]" aria-hidden="true" />

          <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Project sections">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.key);
                    scrollToTab();
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#4B5320] text-[#F4F5EA]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="ml-auto hidden sm:flex items-center gap-2">
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
              >
                <ExternalLink size={12} aria-hidden="true" />
                Live Demo
              </a>
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] text-xs font-semibold text-[var(--color-text)]"
              >
                <FaGithub size={12} aria-hidden="true" />
                Source
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Hero Split */}
      <section className="max-w-5xl mx-auto px-6 py-10 md:py-14 border-b border-[var(--color-border)]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--color-muted)] mb-5">
          <Link to="/" className="hover:text-[var(--color-text)]">Home</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link to="/projects" className="hover:text-[var(--color-text)]">Projects</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <span className="text-[var(--color-text)] font-medium truncate">{project.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-2">
              {catLabel}
            </p>
            <h1 className="font-display uppercase text-4xl sm:text-5xl tracking-tight text-[var(--color-text)] mb-4">
              {project.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed mb-6">
              {project.short_description || project.description?.substring(0, 180)}
            </p>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  {project.category === 'video' ? <Play size={15} aria-hidden="true" /> : <ExternalLink size={15} aria-hidden="true" />}
                  {project.category === 'video' ? 'Watch Video' : 'Live Demo'}
                </a>
              )}
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors"
                >
                  <FaGithub size={15} aria-hidden="true" />
                  Source Code
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            {heroGallery.length > 0 ? (
              <div>
                <div className="rounded-lg overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
                  <ImageCarousel
                    images={heroGallery}
                    alt={project.title}
                    className="aspect-[16/10]"
                    alwaysShowArrows
                    onImageClick={(idx) => setLightbox({ images: heroGallery, index: idx })}
                  />
                </div>
                {heroGallery.length > 1 && (
                  <p className="text-xs text-[var(--color-muted)] mt-2 flex items-center gap-1.5">
                    <ImageIcon size={12} aria-hidden="true" />
                    {heroGallery.length} images. Click to enlarge.
                  </p>
                )}
              </div>
            ) : (
              <div className="aspect-[16/10] rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-xs text-[var(--color-muted)]">
                No preview image available
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Tabs */}
      <div ref={tabRef} className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          <Motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              <div>
                <h2 className="font-display text-2xl text-[var(--color-text)] mb-4">
                  About this project
                </h2>
                <div className="space-y-4">
                  {(project.description || '').split('\n\n').map((para, i) => (
                    <p key={i} className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
                      {para.trim()}
                    </p>
                  ))}
                </div>
              </div>

              {images.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl text-[var(--color-text)]">
                      Screenshots
                    </h2>
                    <span className="text-xs text-[var(--color-muted)]">
                      {images.length} images
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLightbox({ images, index: i })}
                        className="group relative aspect-video rounded-md overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent)] transition-colors"
                        aria-label={`Open screenshot ${i + 1}`}
                      >
                        <img
                          src={img}
                          alt={`${project.title} screenshot ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {features.length > 0 && (
                <div className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
                  <h2 className="font-display text-2xl text-[var(--color-text)] mb-4">
                    Key features
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {features.slice(0, 6).map((feature) => {
                      const name = typeof feature === 'string' ? feature : feature.name;
                      return (
                        <li key={name} className="flex items-start gap-2.5 text-sm text-[var(--color-text)]">
                          <CheckCircle size={15} className="text-[var(--color-accent-text)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                          <span>{name}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {features.length > 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('features');
                        scrollToTab();
                      }}
                      className="mt-4 text-xs font-semibold text-[var(--color-accent-text)] hover:underline"
                    >
                      View all {features.length} features
                    </button>
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-4">
                  Project Metadata
                </h2>
                <dl className="divide-y divide-[var(--color-border)] text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[var(--color-muted)]">Category</dt>
                    <dd className="font-semibold text-[var(--color-text)] capitalize">
                      {project.category || 'Project'}
                    </dd>
                  </div>
                  {project.status && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">Status</dt>
                      <dd className="font-semibold text-[var(--color-text)] capitalize">
                        {project.status}
                      </dd>
                    </div>
                  )}
                  {project.created_at && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">Year</dt>
                      <dd className="font-semibold text-[var(--color-text)]">
                        {new Date(project.created_at).getFullYear()}
                      </dd>
                    </div>
                  )}
                  {techStack.length > 0 && (
                    <div className="pt-3">
                      <dt className="text-[var(--color-muted)] mb-1">Stack</dt>
                      <dd className="font-semibold text-[var(--color-text)]">
                        {techStack.map((t) => (typeof t === 'string' ? t : t.name)).join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'features' && (
          <div>
            <h2 className="font-display text-3xl text-[var(--color-text)] mb-6">
              Features
            </h2>
            {features.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">No feature list recorded for this project.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {features.map((feature, idx) => {
                  const name = typeof feature === 'string' ? feature : feature.name;
                  const desc = typeof feature === 'object' ? feature.description : null;
                  return (
                    <div
                      key={idx}
                      className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-5"
                    >
                      <div className="flex items-start gap-3">
                        <CheckCircle size={16} className="text-[var(--color-accent-text)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--color-text)]">{name}</h3>
                          {desc && <p className="text-xs text-[var(--color-muted)] mt-1">{desc}</p>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'stack' && (
          <div>
            <h2 className="font-display text-3xl text-[var(--color-text)] mb-6">
              Tech Stack
            </h2>
            {techStack.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">No tech stack recorded for this project.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {techStack.map((item, idx) => {
                  const name = typeof item === 'string' ? item : item.name;
                  const role = typeof item === 'object' ? item.role : null;
                  return (
                    <div
                      key={idx}
                      className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-4"
                    >
                      <p className="text-sm font-semibold text-[var(--color-text)]">{name}</p>
                      {role && <p className="text-xs text-[var(--color-muted)] mt-1">{role}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
          </Motion.div>
        </AnimatePresence>
      </div>

      {/* Other Projects */}
      {otherProjects.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-12 border-t border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-3xl text-[var(--color-text)]">
              More Projects
            </h2>
            <Link
              to="/projects"
              className="text-xs font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherProjects.map((other) => (
              <Link
                key={other.id}
                to={`/projects/${other.slug || other.id}`}
                className="group block rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] overflow-hidden transition-colors"
              >
                <div className="aspect-[16/10] bg-[var(--color-bg)] border-b border-[var(--color-border)] overflow-hidden">
                  {other.thumbnail ? (
                    <img
                      src={other.thumbnail}
                      alt={other.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[var(--color-muted)]">
                      No image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-1">
                    {other.category || 'Project'}
                  </p>
                  <h3 className="text-sm font-semibold text-[var(--color-text)] group-hover:text-[var(--color-accent-text)] transition-colors truncate">
                    {other.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {lightbox && (
        <Lightbox
          isOpen
          images={lightbox.images}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
