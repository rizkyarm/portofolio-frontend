import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Download, Mail, MapPin, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { useChReveal } from '../hooks/useReveal';
import { getFileUrl } from '../utils/media';

const values = [
  {
    num: '01',
    title: 'Detail-Oriented',
    desc: 'Setiap komponen memiliki tujuan visual dan fungsional yang jelas.',
  },
  {
    num: '02',
    title: 'Fast Learner',
    desc: 'Beradaptasi cepat dengan arsitektur, tools, dan standar engineering terbaru.',
  },
  {
    num: '03',
    title: 'Collaborative',
    desc: 'Komunikasi terbuka di setiap milestone untuk menjaga arah produk tetap presisi.',
  },
  {
    num: '04',
    title: 'Quality First',
    desc: 'Fokus pada reliabilitas, aksesibilitas WCAG, dan performa produksi.',
  },
];

function groupSkills(skills) {
  const groups = {};
  for (const skill of skills) {
    const key = skill.category || 'General';
    if (!groups[key]) groups[key] = [];
    groups[key].push(skill.name);
  }
  return Object.entries(groups);
}

function getInitials(name) {
  if (!name) return 'RA';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function About() {
  const pageRef = useRef(null);
  const {
    data: profile = null,
    loading: profLoading,
    error: profError,
    fromCache: profCache,
    refetch: refetchProfile,
  } = useApiCache('/profile', {
    transform: (res) => {
      const raw = res.data?.data || res.data;
      if (!raw) return null;
      if (raw.stats && typeof raw.stats === 'string') {
        try {
          raw.stats = JSON.parse(raw.stats);
        } catch {
          raw.stats = {};
        }
      }
      if (raw.avatar) raw.avatar = getFileUrl(raw.avatar);
      if (raw.cv_url) raw.cv_url = getFileUrl(raw.cv_url);
      return raw;
    },
    initialValue: null,
  });

  const {
    data: skills = [],
    loading: skillLoading,
    error: skillError,
    fromCache: skillCache,
  } = useApiCache('/skills', { initialValue: [] });

  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');

  const loading = profLoading || skillLoading;
  useChReveal(pageRef, `${loading}-${skills.length}`);
  const offline = profCache || skillCache;
  const hasError = Boolean(profError || skillError);

  const avatarUrl = profile?.avatar || '';
  const showAvatar = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;
  const groupedSkills = groupSkills(skills);
  const rawStats = profile?.stats || {};
  const statItems = [
    rawStats.projects ? { label: 'Projects Completed', value: `${rawStats.projects}+` } : null,
    rawStats.experience ? { label: 'Years Experience', value: `${rawStats.experience}+` } : null,
    rawStats.clients ? { label: 'Clients Served', value: `${rawStats.clients}+` } : null,
  ].filter(Boolean);

  return (
    <div ref={pageRef} className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title="About"
        description="About Rizki Aditiya Ramadan: Creative Developer, Full-Stack Web Developer, Android Developer, and Digital Creator based in Indonesia."
        path="/about"
      />

      {(offline || hasError) && !loading && (
        <div role="status" className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {hasError ? 'Backend unreachable. Showing available profile data.' : 'Showing cached profile data.'}
            </span>
            <button
              type="button"
              onClick={refetchProfile}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Retry sync
            </button>
          </div>
        </div>
      )}

      {/* Profile Hero */}
      <section className="relative border-b border-[var(--color-border)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-4 flex justify-center md:justify-start">
              {profLoading ? (
                <div
                  className="w-60 aspect-[3/4] rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse"
                  aria-label="Loading profile photo"
                />
              ) : showAvatar ? (
                <div className="w-60 aspect-[3/4] rounded-xl overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)]">
                  <img
                    src={avatarUrl}
                    alt={profile?.name || 'Rizki Aditiya Ramadan'}
                    width="480"
                    height="640"
                    onError={() => setFailedAvatarUrl(avatarUrl)}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className="w-60 aspect-[3/4] rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center wf-serif text-5xl text-[var(--color-text)]"
                  aria-label="Profile initials"
                >
                  {getInitials(profile?.name)}
                </div>
              )}
            </div>

            <div className="md:col-span-8">
              <p className="wf-label mb-4">
                <b>01</b> About
              </p>
              <h1 className="wf-h2 text-[var(--color-text)] mb-4">
                {profile?.name || 'Rizki Aditiya Ramadan'}
              </h1>
              <p className="text-base text-[var(--color-muted)] leading-relaxed mb-6 max-w-[52ch]">
                {profile?.bio ||
                  'Creative Developer & Digital Creator yang berfokus pada pengembangan sistem web, aplikasi Android, dan antarmuka digital yang aksesibel.'}
              </p>

              <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--color-muted)] mb-7">
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
                    {profile.location}
                  </span>
                )}
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--color-text)]"
                  >
                    <Mail size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
                    {profile.email}
                  </a>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/contact" className="wf-pill-ink">
                  Contact Me
                </Link>
                {profile?.cv_url && (
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noreferrer"
                    className="wf-pill-line"
                  >
                    <Download size={15} aria-hidden="true" />
                    Download CV
                  </a>
                )}
              </div>
            </div>
          </div>

          {statItems.length > 0 && (
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12 pt-8 border-t border-[var(--color-border)]">
              {statItems.map((item) => (
                <div key={item.label} className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
                  <dt className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-accent-text)]">{item.label}</dt>
                  <dd className="wf-serif text-4xl text-[var(--color-text)] mt-2">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="wf-rv max-w-6xl mx-auto px-6 lg:px-10 py-14 lg:py-20 border-b border-[var(--color-border)]">
        <p className="wf-label mb-3">
          <b>02</b> Capabilities
        </p>
        <h2 className="wf-h2 text-[var(--color-text)] mb-10">
          Technical Stack.
        </h2>
        {skillLoading ? (
          <p role="status" className="text-sm text-[var(--color-muted)]">Loading skills...</p>
        ) : groupedSkills.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">No skills recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[var(--color-border)] bg-[var(--color-surface)]">
            {groupedSkills.map(([category, names]) => (
              <div key={category} className="p-6 border-r border-b border-[var(--color-border)]">
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-accent-text)] mb-3">{category}</h3>
                <ul className="space-y-1.5 text-sm text-[var(--color-text)]">
                  {names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Principles */}
      <section className="wf-rv max-w-6xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
        <p className="wf-label mb-3">
          <b>03</b> Approach
        </p>
        <h2 className="wf-h2 text-[var(--color-text)] mb-10">
          How I Work.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {values.map((val) => (
            <div key={val.num} className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
              <p className="wf-serif text-xl text-[var(--color-accent-text)] mb-2">{val.num}</p>
              <h3 className="text-base font-semibold text-[var(--color-text)] mb-1.5">{val.title}</h3>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
