import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderOpen, Star, Wrench, MessageSquare,
  TrendingUp, Plus,
  CheckCircle, Clock, AlertCircle, ArrowUpRight, RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import { useChReveal } from '../../hooks/useReveal';

function Skeleton({ className = '' }) {
  return <div className={`bg-[var(--color-border)] animate-pulse rounded-xl ${className}`} />;
}

function StatCard(props) {
  const { label, value, sub, loading, to } = props;
  const card = (
    <div className={`bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 hover:border-[var(--color-border-strong)] transition-colors group ${to ? 'cursor-pointer' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--color-bg)] border border-[var(--color-border)]">
          <props.icon size={18} className="text-[var(--color-accent-text)]" aria-hidden="true" />
        </div>
        {to && (
          <ArrowUpRight
            size={15}
            aria-hidden="true"
            className="text-[var(--color-muted)] group-hover:text-[var(--color-text)] transition-colors"
          />
        )}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-7 w-16 mb-1" />
          <Skeleton className="h-3 w-24" />
        </>
      ) : (
        <>
          <div className="wf-serif text-3xl text-[var(--color-text)] mb-0.5">
            {value}
          </div>
          <div className="text-xs font-medium text-[var(--color-muted)]">{label}</div>
          {sub && (
            <div className="text-xs font-semibold mt-1.5 text-[var(--color-accent-text)]">
              {sub}
            </div>
          )}
        </>
      )}
    </div>
  );

  return to ? <Link to={to}>{card}</Link> : card;
}

function StatusBadge({ status }) {
  const isLive = status === 'live';
  return (
    <span className={`text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full border ${
      isLive
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
        : 'bg-[var(--color-bg)] text-[var(--color-muted)] border-[var(--color-border)]'
    }`}>
      {isLive ? 'Live' : 'Draft'}
    </span>
  );
}

function CategoryBadge({ category }) {
  return (
    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)]">
      {category || 'Project'}
    </span>
  );
}

export default function Dashboard() {
  const pageRef = useRef(null);
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  useChReveal(pageRef, `${loading}-${projects.length}`);

  const fetchDashboard = useCallback(() => {
    return Promise.all([
      api.get('/admin/projects'),
      api.get('/admin/messages'),
      api.get('/skills'),
      api.get('/services'),
    ])
      .then(([projRes, msgRes, skillRes, svcRes]) => {
        const projs = projRes.data.data || projRes.data || [];
        const msgs = msgRes.data.data || msgRes.data || [];
        const skills = skillRes.data.data || skillRes.data || [];
        const svcs = svcRes.data.data || svcRes.data || [];

        setProjects(projs.slice(0, 5));
        setMessages(msgs.slice(0, 4));
        setStats({
          projects: projs.length,
          live: projs.filter((p) => p.status === 'live').length,
          unread: msgs.filter((m) => !m.is_read).length,
          messages: msgs.length,
          skills: skills.length,
          services: svcs.length,
        });
        setApiError(false);
      })
      .catch(() => {
        setApiError(true);
        setStats(null);
        setProjects([]);
        setMessages([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const loadDashboard = () => {
    setLoading(true);
    setApiError(false);
    fetchDashboard();
  };

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Selamat pagi' : hour < 17 ? 'Selamat siang' : 'Selamat malam';

  return (
    <div ref={pageRef} className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[var(--color-border)]">
        <div>
          <p className="wf-label mb-2">
            <b>01</b> {greeting}
          </p>
          <h1 className="wf-serif text-4xl text-[var(--color-text)]">
            Dashboard.
          </h1>
        </div>
        <Link to="/admin/projects/create" className="wf-pill-ink self-start sm:self-auto">
          <Plus size={15} aria-hidden="true" />
          Tambah Project
        </Link>
      </div>

      {apiError && !loading && (
        <div role="alert" className="mb-6 rounded-xl bg-[var(--color-surface)] border border-red-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm text-[var(--color-text)]">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" aria-hidden="true" />
            Gagal memuat data dari server backend.
          </span>
          <button type="button" onClick={loadDashboard} className="wf-pill-line text-xs min-h-[38px] px-4">
            <RefreshCw size={13} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FolderOpen}
          label="Total Projects"
          value={stats ? stats.projects : '0'}
          sub={stats ? `${stats.live} live` : 'Belum tersedia'}
          loading={loading}
          to="/admin/projects"
        />
        <StatCard
          icon={MessageSquare}
          label="Pesan Masuk"
          value={stats ? stats.messages : '0'}
          sub={stats?.unread ? `${stats.unread} belum dibaca` : 'Semua terbaca'}
          loading={loading}
          to="/admin/messages"
        />
        <StatCard
          icon={Star}
          label="Skills"
          value={stats ? stats.skills : '0'}
          sub="Tech stack aktif"
          loading={loading}
          to="/admin/skills"
        />
        <StatCard
          icon={Wrench}
          label="Services"
          value={stats ? stats.services : '0'}
          sub="Layanan tersedia"
          loading={loading}
          to="/admin/services"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
            <div>
              <h2 className="wf-serif text-xl text-[var(--color-text)]">
                Project Terbaru
              </h2>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">
                5 project terakhir yang ditambahkan
              </p>
            </div>
            <Link
              to="/admin/projects"
              className="wf-more text-xs text-[var(--color-accent-text)]"
            >
              Lihat Semua
              <svg className="wf-ico" aria-hidden="true">
                <use href="#i-arrow" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div role="status" className="p-5 flex flex-col gap-3">
              <p className="text-xs text-[var(--color-muted)]">Memuat project...</p>
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
              <div className="w-14 h-14 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-2xl flex items-center justify-center mb-3">
                <FolderOpen size={22} className="text-[var(--color-muted)]" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-[var(--color-text)] mb-1">
                Belum ada project
              </p>
              <p className="text-xs text-[var(--color-muted)] mb-4">
                Tambahkan project pertama Anda sekarang.
              </p>
              <Link to="/admin/projects/create" className="wf-pill-ink text-xs">
                <Plus size={13} aria-hidden="true" />
                Tambah Project
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--color-border)]">
                    <th className="text-left px-5 py-3 text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em]">
                      Project
                    </th>
                    <th className="text-left px-3 py-3 text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em] hidden sm:table-cell">
                      Kategori
                    </th>
                    <th className="text-left px-3 py-3 text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em]">
                      Status
                    </th>
                    <th className="text-right px-5 py-3 text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em]">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      className="border-b last:border-0 border-[var(--color-border)] hover:bg-[var(--color-bg)]/50 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-sm text-[var(--color-text)] truncate max-w-[180px]">
                          {project.title}
                        </div>
                        <div className="text-xs text-[var(--color-muted)] mt-0.5 truncate max-w-[180px]">
                          {project.short_description || 'Tanpa deskripsi singkat'}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 hidden sm:table-cell">
                        <CategoryBadge category={project.category} />
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/admin/projects/${project.id}/edit`}
                          className="text-xs font-semibold text-[var(--color-accent-text)] hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5">
            <h2 className="wf-serif text-xl text-[var(--color-text)] mb-4">
              Project Overview
            </h2>
            {loading ? (
              <div className="flex flex-col gap-2">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-8" />)}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Website', key: 'website' },
                  { label: 'Android', key: 'android' },
                  { label: 'Video', key: 'video' },
                  { label: 'Design', key: 'design' },
                ].map((cat) => {
                  const count = projects.filter((p) => p.category === cat.key).length;
                  const total = projects.length || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={cat.key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-[var(--color-text)]">{cat.label}</span>
                        <span className="text-[var(--color-muted)]">{count} project</span>
                      </div>
                      <div className="h-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--color-accent-text)] transition-all duration-500"
                          style={{ width: `${count > 0 ? Math.max(pct, 8) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden flex-1">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <div>
                <h2 className="wf-serif text-xl text-[var(--color-text)]">
                  Pesan Terbaru
                </h2>
                {stats?.unread > 0 && (
                  <p className="text-xs text-[var(--color-accent-text)] font-semibold mt-0.5">
                    {stats.unread} belum dibaca
                  </p>
                )}
              </div>
              <Link
                to="/admin/messages"
                className="wf-more text-xs text-[var(--color-accent-text)]"
              >
                Semua
                <svg className="wf-ico" aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </Link>
            </div>

            {loading ? (
              <div className="p-4 flex flex-col gap-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                <MessageSquare size={24} className="text-[var(--color-muted)] opacity-50 mb-2" aria-hidden="true" />
                <p className="text-xs text-[var(--color-muted)]">Belum ada pesan masuk</p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 px-5 py-3.5 transition-colors ${
                      !msg.is_read ? 'bg-[var(--color-bg)]' : 'hover:bg-[var(--color-bg)]/50'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] flex items-center justify-center wf-serif text-[var(--color-accent-fg)] text-xs flex-shrink-0">
                      {msg.name?.charAt(0).toUpperCase() || 'M'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--color-text)] truncate">
                          {msg.name}
                        </span>
                        {!msg.is_read && (
                          <span className="w-1.5 h-1.5 bg-[var(--color-accent-text)] rounded-full flex-shrink-0" aria-label="Belum dibaca" />
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-muted)] truncate mt-0.5">
                        {msg.subject || msg.body}
                      </p>
                      <p className="text-[11px] text-[var(--color-muted)] opacity-75 mt-0.5">
                        {msg.created_at}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="wf-rv mt-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5">
        <h2 className="wf-serif text-xl text-[var(--color-text)] mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/admin/projects/create', icon: Plus, label: 'Project Baru' },
            { to: '/admin/messages', icon: MessageSquare, label: 'Cek Pesan' },
            { to: '/admin/skills', icon: Star, label: 'Kelola Skills' },
            { to: '/admin/profile', icon: TrendingUp, label: 'Edit Profil' },
          ].map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="flex items-center gap-3 px-4 py-3 min-h-[44px] rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-colors"
            >
              <action.icon size={16} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {action.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[var(--color-muted)]">
        <div className="flex items-center gap-1.5">
          {apiError ? (
            <>
              <AlertCircle size={13} className="text-red-500" aria-hidden="true" />
              <span>API tidak terjangkau</span>
            </>
          ) : (
            <>
              <CheckCircle size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>API terhubung</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={13} aria-hidden="true" />
          Last updated: {new Date().toLocaleTimeString('id-ID')}
        </div>
        {stats?.unread > 0 && (
          <div className="flex items-center gap-1.5 text-[var(--color-accent-text)] font-semibold">
            <AlertCircle size={13} aria-hidden="true" />
            {stats.unread} pesan belum dibaca
          </div>
        )}
      </div>
    </div>
  );
}
