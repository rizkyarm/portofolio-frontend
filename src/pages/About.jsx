import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Mail, MapPin, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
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
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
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
      <section className="max-w-5xl mx-auto px-6 py-12 border-b border-[var(--color-border)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 flex justify-center md:justify-start">
            {profLoading ? (
              <div
                className="w-60 h-72 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse"
                aria-label="Loading profile photo"
              />
            ) : showAvatar ? (
              <img
                src={avatarUrl}
                alt={profile?.name || 'Rizki Aditiya Ramadan'}
                onError={() => setFailedAvatarUrl(avatarUrl)}
                className="w-60 h-72 object-cover object-top rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ) : (
              <div
                className="w-60 h-72 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center font-display text-4xl text-[var(--color-text)]"
                aria-label="Profile initials"
              >
                {getInitials(profile?.name)}
              </div>
            )}
          </div>

          <div className="md:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-2">
              About
            </p>
            <h1 className="font-display uppercase text-4xl sm:text-5xl tracking-tight text-[var(--color-text)] mb-4">
              {profile?.name || 'Rizki Aditiya Ramadan'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed mb-6 max-w-2xl">
              {profile?.bio ||
                'Creative Developer & Digital Creator yang berfokus pada pengembangan sistem web, aplikasi Android, dan antarmuka digital yang aksesibel.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-muted)] mb-6">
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
              <Link
                to="/contact"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Contact Me
              </Link>
              {profile?.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors"
                >
                  <Download size={15} aria-hidden="true" />
                  Download CV
                </a>
              )}
            </div>
          </div>
        </div>

        {statItems.length > 0 && (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10 pt-8 border-t border-[var(--color-border)]">
            {statItems.map((item) => (
              <div key={item.label} className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
                <dt className="text-xs text-[var(--color-muted)]">{item.label}</dt>
                <dd className="font-display text-3xl text-[var(--color-text)] mt-1">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* Skills Matrix */}
      <section className="max-w-5xl mx-auto px-6 py-12 border-b border-[var(--color-border)]">
        <h2 className="font-display text-3xl sm:text-4xl text-[var(--color-text)] mb-6">
          Technical Stack
        </h2>
        {skillLoading ? (
          <p role="status" className="text-sm text-[var(--color-muted)]">Loading skills...</p>
        ) : groupedSkills.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">No skills recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {groupedSkills.map(([category, names]) => (
              <div
                key={category}
                className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-5"
              >
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-accent-text)] mb-3">
                  {category}
                </h3>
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
      <section className="max-w-5xl mx-auto px-6 py-12">
        <h2 className="font-display text-3xl sm:text-4xl text-[var(--color-text)] mb-6">
          How I Work
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {values.map((val) => (
            <div
              key={val.num}
              className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6"
            >
              <p className="text-xs font-bold text-[var(--color-accent-text)] mb-2">{val.num}</p>
              <h3 className="text-base font-semibold text-[var(--color-text)] mb-1.5">{val.title}</h3>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
