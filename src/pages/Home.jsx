import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { useChReveal } from '../hooks/useReveal';
import { getFileUrl } from '../utils/media';

const disciplines = [
  {
    tag: 'Web Platforms',
    title: 'Web Development',
    desc: 'Full-stack React, TypeScript, and REST/NestJS applications engineered for speed.',
    to: '/projects?category=website',
  },
  {
    tag: 'Mobile Native',
    title: 'Android Apps',
    desc: 'Kotlin and Jetpack Compose experiences tailored for everyday reliability.',
    to: '/projects?category=android',
  },
  {
    tag: 'Motion & Story',
    title: 'Video Production',
    desc: 'Editorial pacing, color grading, and crisp sound design for product stories.',
    to: '/projects?category=video',
  },
  {
    tag: 'Interfaces',
    title: 'UI/UX Design',
    desc: 'Accessible design systems, clear typography, and purposeful interaction.',
    to: '/projects?category=design',
  },
];

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function range(p, a, b) {
  return clamp01((p - a) / (b - a));
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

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
  const pageRef = useRef(null);
  const storyRef = useRef(null);
  const marqueeRef = useRef(null);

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

  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useChReveal(pageRef, `${projLoading}-${svcLoading}-${skillLoading}`);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMediaChange = (e) => setPrefersReducedMotion(e.matches);
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;

      const cp = storyRef.current;
      if (cp) {
        const rect = cp.getBoundingClientRect();
        const scrollable = Math.max(1, cp.offsetHeight - window.innerHeight);
        const p = clamp01(-rect.top / scrollable);

        const tIntro = easeOut(range(p, 0, 0.24));
        const tCliff = easeOut(range(p, 0.02, 0.36));
        const tScene = easeOut(range(p, 0.22, 0.48));
        const tPanAIn = easeOut(range(p, 0.28, 0.44));
        const tPanAOut = easeOut(range(p, 0.52, 0.64));
        const tPanBIn = easeOut(range(p, 0.58, 0.72));
        const tPanBOut = easeOut(range(p, 0.76, 0.86));
        const tSights = easeOut(range(p, 0.78, 0.96));

        cp.style.setProperty('--title-y', `${(-tCliff * 90).toFixed(1)}px`);
        cp.style.setProperty('--title-s', `${(1 + tCliff * 0.14).toFixed(4)}`);
        cp.style.setProperty('--title-o', `${(1 - range(p, 0.16, 0.34)).toFixed(3)}`);
        cp.style.setProperty('--ridge-y', `${(tCliff * 40).toFixed(1)}px`);
        cp.style.setProperty('--ridge-s', `${(1 + tCliff * 0.08).toFixed(4)}`);
        cp.style.setProperty('--cl-x', `${(-24 - tCliff * 65).toFixed(1)}%`);
        cp.style.setProperty('--cr-x', `${(24 + tCliff * 65).toFixed(1)}%`);
        cp.style.setProperty('--cl-s', `${(1.04 + tCliff * 0.12).toFixed(4)}`);
        cp.style.setProperty('--cr-s', `${(1.04 + tCliff * 0.12).toFixed(4)}`);

        cp.style.setProperty('--intro-o', `${(1 - tIntro).toFixed(3)}`);
        cp.style.setProperty('--intro-y', `${(-tIntro * 36).toFixed(1)}px`);

        cp.style.setProperty('--sc-o', `${tScene.toFixed(3)}`);
        cp.style.setProperty('--sc-s', `${(1.08 - tScene * 0.08).toFixed(4)}`);
        cp.style.setProperty('--sh', `${Math.max(tScene * 0.85, tSights * 0.9).toFixed(3)}`);
        cp.style.setProperty('--hd-band', p > 0.18 ? '1' : '0');

        const paO = tPanAIn * (1 - tPanAOut);
        cp.style.setProperty('--pa-o', paO.toFixed(3));
        cp.style.setProperty('--pa-y', `${((1 - tPanAIn) * 44 - tPanAOut * 36).toFixed(1)}px`);

        const pbO = tPanBIn * (1 - tPanBOut);
        cp.style.setProperty('--pb-o', pbO.toFixed(3));
        cp.style.setProperty('--pb-y', `${((1 - tPanBIn) * 44 - tPanBOut * 36).toFixed(1)}px`);

        cp.style.setProperty('--s-x', `${((1 - tSights) * 100).toFixed(2)}vw`);
        cp.style.setProperty('--s-o', tSights.toFixed(3));
      }

      const mq = marqueeRef.current;
      if (mq) {
        const r = mq.getBoundingClientRect();
        const prog = clamp01((window.innerHeight - r.top) / (window.innerHeight + r.height));
        mq.style.setProperty('--mq', `${(6 - prog * 28).toFixed(2)}vw`);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [prefersReducedMotion]);

  const loading = projLoading || skillLoading || svcLoading || profLoading;
  const offline = projCache || skillCache || svcCache || profCache;
  const allOffline = offline && !loading;

  const featuredProjects = projects.slice(0, 3);
  const avatarUrl = profile?.avatar || '';
  const showAvatarImage = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;
  const groupedSkills = groupSkillsByCategory(skills);
  const coreStack = skills.length > 0
    ? skills.slice(0, 3).map((s) => s.name).join(', ')
    : 'React, NestJS, Kotlin';

  return (
    <div ref={pageRef} className="min-h-screen text-[var(--color-text)]">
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
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {projError
                ? 'Backend unreachable. Showing available fallback layout.'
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

      {/* 1. Scroll Story Hero */}
      <section ref={storyRef} className="wf-cp" aria-labelledby="cp-title">
        <div className="wf-stage">
          <h1 id="cp-title" className="wf-title">
            Rizki Aditiya
          </h1>

          <div className="wf-ridge" aria-hidden="true" />
          <div className="wf-cliff wf-cliff-l" aria-hidden="true" />
          <div className="wf-cliff wf-cliff-r" aria-hidden="true" />

          <div className="wf-scene">
            {showAvatarImage ? (
              <img
                src={avatarUrl}
                alt={profile?.name || 'Rizki Aditiya Ramadan'}
                width="1600"
                height="1200"
                fetchPriority="high"
                onError={() => setFailedAvatarUrl(avatarUrl)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-[#2B3631] via-[#1D2421] to-[#141917]" />
            )}
          </div>

          <div className="wf-shade" aria-hidden="true" />

          {/* Intro layer */}
          <div
            className="absolute left-1/2 bottom-[clamp(48px,12vh,140px)] z-[9] w-[min(600px,calc(100%-40px))] text-center"
            style={{
              transform: 'translate3d(-50%, var(--intro-y, 0px), 0)',
              opacity: prefersReducedMotion ? 0 : 'var(--intro-o, 1)',
              pointerEvents: prefersReducedMotion ? 'none' : 'auto',
            }}
          >
            <p className="text-lg sm:text-xl font-medium leading-snug text-[#F5F2EC] drop-shadow">
              {profile?.bio || 'Web platforms, Android apps, and digital interfaces crafted with precision.'}
            </p>
            <ul className="flex flex-wrap justify-center gap-2.5 mt-6" aria-label="Highlights">
              {['Web Apps', 'Android', 'UI/UX'].map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center h-10 px-4 rounded-full bg-[#F5F2EC]/15 border border-[#F5F2EC]/45 backdrop-blur-md text-sm font-medium text-[#F5F2EC]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          {/* Panel A */}
          <div
            className="hidden md:block absolute top-1/2 z-[9] w-[min(620px,max(46%,360px))] text-left pointer-events-none"
            style={{
              left: 'calc(var(--side) + var(--cell))',
              opacity: prefersReducedMotion ? 0 : 'var(--pa-o, 0)',
              transform: 'translate3d(0, calc(-50% + var(--pa-y, 44px)), 0)',
            }}
          >
            <h2 className="wf-serif text-[clamp(36px,4.8vw,76px)] leading-[0.95] tracking-[-0.015em] text-[#F5F2EC] drop-shadow-lg">
              Crafted for the web. Built to endure.
            </h2>
            <p className="mt-5 text-base sm:text-lg font-medium text-[#F5F2EC]/90 max-w-[44ch]">
              From architecture to interface, every detail is engineered for real users and clean performance.
            </p>
            <dl className="grid grid-cols-2 gap-10 mt-10 max-w-[440px]">
              <div>
                <dt className="wf-serif text-[clamp(32px,3.6vw,56px)] leading-[0.9] text-[#D4AD4C]">
                  {profile?.location || 'Lampung'}
                </dt>
                <dd className="mt-2 text-sm text-[#F5F2EC]/80">Based in Indonesia</dd>
              </div>
              <div>
                <dt className="wf-serif text-[clamp(32px,3.6vw,56px)] leading-[0.9] text-[#D4AD4C]">
                  {projects.length > 0 ? projects.length : '4'}
                </dt>
                <dd className="mt-2 text-sm text-[#F5F2EC]/80">
                  {projects.length > 0 ? 'Shipped projects in archive' : 'Core creative disciplines'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Panel B */}
          <div
            className="hidden md:block absolute top-1/2 left-1/2 z-[9] w-[min(740px,calc(100%-40px))] text-center"
            style={{
              opacity: prefersReducedMotion ? 0 : 'var(--pb-o, 0)',
              transform: 'translate3d(-50%, calc(-50% + var(--pb-y, 44px)), 0)',
              pointerEvents: prefersReducedMotion ? 'none' : 'auto',
            }}
          >
            <h2 className="wf-serif text-[clamp(36px,5vw,80px)] leading-[0.95] tracking-[-0.015em] text-[#F5F2EC] drop-shadow-lg">
              Systems that feel effortless to use.
            </h2>
            <p className="mt-5 text-base sm:text-lg font-medium text-[#F5F2EC]/90 max-w-[46ch] mx-auto">
              Core stack: {coreStack}. Available for select freelance and product collaborations.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/projects" className="wf-pill">
                <svg className="wf-ico" aria-hidden="true">
                  <use href="#i-arrow-ne" />
                </svg>
                Browse projects
              </Link>
              {profile?.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full border border-[#F5F2EC]/45 text-[#F5F2EC] text-sm font-semibold hover:border-[#F5F2EC] transition-colors"
                >
                  <Download size={14} aria-hidden="true" />
                  Download CV
                </a>
              )}
            </div>
          </div>

          {/* Sights / 4 Disciplines Track */}
          <div
            className="absolute inset-x-0 bottom-6 md:bottom-auto md:top-1/2 z-[9]"
            style={{
              opacity: prefersReducedMotion ? 1 : 'var(--s-o, 0)',
              transform: prefersReducedMotion
                ? 'translate3d(0, -50%, 0)'
                : 'translate3d(var(--s-x, 100vw), -50%, 0)',
            }}
          >
            <div
              className="flex items-end justify-between gap-4 pb-5"
              style={{ paddingInline: 'var(--side)' }}
            >
              <h2 className="wf-serif text-[clamp(28px,3.2vw,50px)] leading-none text-[#F5F2EC]">
                Four disciplines to explore
              </h2>
              <Link
                to="/services"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141917]/70 backdrop-blur-md text-sm font-semibold text-[#F5F2EC] hover:bg-[#141917] transition-colors"
              >
                All services
                <svg className="wf-ico" aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </Link>
            </div>

            <ul
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              style={{ paddingInline: 'var(--side)' }}
              aria-label="Core disciplines"
            >
              {disciplines.map((item) => (
                <li key={item.title}>
                  <Link
                    to={item.to}
                    className="flex flex-col justify-between min-h-[168px] md:min-h-[210px] p-5 md:p-6 rounded-[20px] bg-[#F5F2EC] text-[#232B28] shadow-[0_22px_60px_rgba(14,18,16,0.28)] hover:-translate-y-1 transition-transform duration-300"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7C5D14]">
                      {item.tag}
                    </span>
                    <div className="mt-auto pt-4">
                      <h3 className="wf-serif text-2xl leading-none text-[#232B28]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-snug text-[#4A534E] line-clamp-2">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Section 01: Projects (Hairline Grid + Marquee + Sticky Stacking Cards) */}
      <section className="relative py-24 lg:py-36 bg-[var(--color-bg)] text-[var(--color-text)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>

        <div
          className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-y-7 items-end"
          style={{ paddingInline: 'var(--side)' }}
        >
          <p className="wf-label md:col-span-1 self-start pt-2" style={{ paddingInline: 'var(--cell)' }}>
            <b>01</b> Projects
          </p>
          <h2 className="wf-h2 md:col-span-2" style={{ paddingInline: 'var(--cell)' }}>
            Selected work built to ship.
          </h2>
          <div className="md:col-span-1" style={{ paddingInline: 'var(--cell)' }}>
            <p className="text-sm sm:text-base text-[var(--color-muted)] mb-5 max-w-[32ch]">
              Web applications, Android software, and visual systems designed from brief to production.
            </p>
            <Link to="/projects" className="wf-more">
              All projects
              <svg className="wf-ico" aria-hidden="true">
                <use href="#i-arrow" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Scroll-driven Marquee */}
        <div
          ref={marqueeRef}
          aria-hidden="true"
          className="relative z-10 my-14 lg:my-20 overflow-hidden border-y border-[var(--color-border)]"
        >
          <p
            className="wf-serif inline-flex items-center whitespace-nowrap py-2 text-[clamp(64px,11vw,190px)] leading-none tracking-[-0.035em]"
            style={{ transform: 'translate3d(var(--mq, 6vw), 0, 0)' }}
          >
            Projects<i className="wf-star" />Web &amp; Android<i className="wf-star" />Creative Code<i className="wf-star" />Projects<i className="wf-star" />
          </p>
        </div>

        {/* Sticky Stacking Project Cards */}
        <div className="relative z-10" style={{ paddingInline: 'var(--side)' }}>
          {projLoading ? (
            <div role="status" className="space-y-6">
              <p className="text-xs text-[var(--color-muted)]">Loading featured projects...</p>
              <div className="h-[60vh] rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
            </div>
          ) : featuredProjects.length === 0 ? (
            <div className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-10 text-center">
              <p className="text-base font-semibold mb-2">No projects loaded yet.</p>
              <p className="text-sm text-[var(--color-muted)] mb-5">
                {projError ? 'Backend API is currently unreachable.' : 'Projects will appear here once published.'}
              </p>
              <button type="button" onClick={refetchProjects} className="wf-pill-ink">
                Retry sync
              </button>
            </div>
          ) : (
            <ol className="list-none m-0 p-0">
              {featuredProjects.map((project, idx) => (
                <li key={project.id} className="wf-jcard">
                  {project.thumbnail && (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover -z-10"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-[#141917]/90 via-[#141917]/45 to-[#141917]/20"
                  />
                  <div className="p-6 sm:p-10 lg:p-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="max-w-xl">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D4AD4C] mb-2">
                        {String(idx + 1).padStart(2, '0')} · {project.category || 'Project'}
                      </p>
                      <h3 className="wf-serif text-3xl sm:text-5xl text-[#EBE7E0] leading-[0.98]">
                        {project.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#EBE7E0]/80 mt-3 line-clamp-2">
                        {project.short_description || project.description}
                      </p>
                    </div>
                    <Link
                      to={`/projects/${project.slug || project.id}`}
                      className="wf-pill self-start sm:self-end"
                    >
                      View case study
                      <svg className="wf-ico" aria-hidden="true">
                        <use href="#i-arrow-ne" />
                      </svg>
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* 3. Section 02: Services (Night #1D1814 Band) */}
      <section className="wf-night relative py-24 lg:py-32">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>

        <div
          className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-y-7 items-end mb-14"
          style={{ paddingInline: 'var(--side)' }}
        >
          <p className="wf-label md:col-span-1 self-start pt-2" style={{ paddingInline: 'var(--cell)' }}>
            <b>02</b> Services
          </p>
          <h2 className="wf-h2 md:col-span-2 text-[#EBE7E0]" style={{ paddingInline: 'var(--cell)' }}>
            How we can work together.
          </h2>
          <div className="md:col-span-1" style={{ paddingInline: 'var(--cell)' }}>
            <p className="text-sm sm:text-base text-[var(--dim)] mb-5 max-w-[32ch]">
              Structured deliverables from discovery and UI design to production deployment.
            </p>
            <Link to="/services" className="wf-more text-[#EBE7E0]">
              Explore services
              <svg className="wf-ico" aria-hidden="true">
                <use href="#i-arrow" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="relative z-10" style={{ paddingInline: 'var(--side)' }}>
          {svcLoading ? (
            <p role="status" className="text-sm text-[var(--dim)]" style={{ paddingInline: 'var(--cell)' }}>
              Loading services...
            </p>
          ) : services.length === 0 ? (
            <p className="text-sm text-[var(--dim)]" style={{ paddingInline: 'var(--cell)' }}>
              Services data is currently unavailable.
            </p>
          ) : (
            <div className={`wf-rv grid grid-cols-1 gap-5 ${services.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              {services.map((service) => (
                <article
                  key={service.id}
                  className="rounded-xl bg-[#1D2421] border border-[var(--line-cream)] p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3 mb-3">
                      <h3 className="wf-serif text-2xl text-[#EBE7E0]">
                        {service.title}
                      </h3>
                      {service.price_range && (
                        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#D4AD4C] whitespace-nowrap">
                          {service.price_range}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[var(--dim)] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[var(--line-cream)]">
                    <Link
                      to="/contact"
                      className="wf-more text-sm text-[#EBE7E0]"
                    >
                      Inquire
                      <svg className="wf-ico" aria-hidden="true">
                        <use href="#i-arrow" />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Section 03: Capabilities Board */}
      <section className="relative py-24 lg:py-32 bg-[var(--color-bg)] text-[var(--color-text)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>

        <div
          className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-y-7 items-end mb-14"
          style={{ paddingInline: 'var(--side)' }}
        >
          <p className="wf-label md:col-span-1 self-start pt-2" style={{ paddingInline: 'var(--cell)' }}>
            <b>03</b> Capabilities
          </p>
          <h2 className="wf-h2 md:col-span-2" style={{ paddingInline: 'var(--cell)' }}>
            Tools and craft.
          </h2>
          <div className="md:col-span-1" style={{ paddingInline: 'var(--cell)' }}>
            <p className="text-sm sm:text-base text-[var(--color-muted)] mb-3 max-w-[32ch]">
              {profile?.degree || 'S1 Teknik Informatika'} · {profile?.location || 'Bandar Lampung'}
            </p>
            {profile?.email && (
              <p className="text-sm font-semibold text-[var(--color-text)] mb-5">
                <a href={`mailto:${profile.email}`} className="hover:underline">
                  {profile.email}
                </a>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/contact" className="wf-pill-ink">
                Start a conversation
              </Link>
              {profile?.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noreferrer"
                  className="wf-pill-line"
                >
                  <Download size={14} aria-hidden="true" />
                  CV
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 wf-rv" style={{ paddingInline: 'var(--side)' }}>
          {skillLoading ? (
            <p role="status" className="text-sm text-[var(--color-muted)]" style={{ paddingInline: 'var(--cell)' }}>
              Loading capabilities...
            </p>
          ) : groupedSkills.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]" style={{ paddingInline: 'var(--cell)' }}>
              Capabilities data is currently unavailable.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[var(--color-border)] bg-[var(--color-surface)]">
              {groupedSkills.map(([categoryName, names]) => (
                <div
                  key={categoryName}
                  className="p-6 border-r border-b border-[var(--color-border)]"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-accent-text)] mb-3">
                    {categoryName}
                  </p>
                  <ul className="space-y-1.5 text-sm text-[var(--color-text)]">
                    {names.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
