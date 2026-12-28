import { useState, useEffect } from 'react';
import {
  Mail, MailOpen, Trash2, Search, X,
  CheckCircle, AlertCircle, Clock,
  ChevronLeft, ChevronRight, RefreshCw,
  MessageSquare, Reply,
} from 'lucide-react';
import api from '../../services/api';

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const ok = toast.type === 'success';
  return (
    <div role="status" className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-full shadow-xl text-sm font-semibold ${ok ? 'bg-[#141917] text-[#EBE7E0] border border-[#D4AD4C]/40' : 'bg-red-600 text-white'}`}>
      {ok ? <CheckCircle size={16} className="text-[#D4AD4C]" aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
      {toast.message}
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi" className="ml-1 opacity-70 hover:opacity-100">
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

function DeleteModal({ message, onConfirm, onCancel, loading }) {
  useEffect(() => {
    if (!message) return;
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [message, onCancel]);

  if (!message) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="delete-msg-title" className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl p-6 w-full max-w-sm shadow-2xl border bg-[var(--color-surface)] border-[var(--color-border)]">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-red-500/10">
          <Trash2 size={20} className="text-red-500" aria-hidden="true" />
        </div>
        <h3 id="delete-msg-title" className="wf-serif text-xl text-center text-[var(--color-text)] mb-2">
          Hapus Pesan?
        </h3>
        <p className="text-sm text-center mb-5 text-[var(--color-muted)]">
          Pesan dari <strong className="text-[var(--color-text)]">{message.name}</strong> akan dihapus permanen.
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={onCancel} disabled={loading} className="wf-pill-line flex-1 text-xs">
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 min-h-[44px] bg-red-600 text-white text-xs font-semibold rounded-full hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Trash2 size={14} aria-hidden="true" />
            {loading ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageDetail({ message, onClose, onMarkRead, onDelete }) {
  useEffect(() => {
    if (!message) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [message, onClose]);

  if (!message) return null;
  const initials = message.name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="msg-detail-name" className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg shadow-2xl border overflow-hidden bg-[var(--color-surface)] border-[var(--color-border)]">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[var(--color-border)]">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--color-accent)] text-[var(--color-accent-fg)] wf-serif text-sm flex-shrink-0">
            {initials || 'M'}
          </div>
          <div className="flex-1 min-w-0">
            <div id="msg-detail-name" className="wf-serif text-base truncate text-[var(--color-text)]">
              {message.name}
            </div>
            <div className="text-xs truncate text-[var(--color-muted)]">
              {message.email}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesan"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl bg-[var(--color-bg)] text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {message.subject && (
            <div className="mb-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1 text-[var(--color-accent-text)]">
                Subjek
              </div>
              <div className="font-semibold text-[var(--color-text)]">
                {message.subject}
              </div>
            </div>
          )}

          <div className="mb-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] mb-2 text-[var(--color-accent-text)]">
              Pesan
            </div>
            <div className="rounded-xl p-4 text-sm leading-relaxed bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)]">
              {message.body}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted)]">
            <div className="flex items-center gap-1.5">
              <Clock size={12} aria-hidden="true" />
              {message.created_at}
            </div>
            {message.is_read && (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle size={12} aria-hidden="true" />
                Sudah dibaca
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${message.email}&su=Re: ${message.subject || 'Pesan dari Portfolio'}`}
            target="_blank"
            rel="noreferrer"
            className="wf-pill-ink flex-1 text-xs"
          >
            <Reply size={14} aria-hidden="true" />
            Balas via Gmail
          </a>
          {!message.is_read && (
            <button
              type="button"
              onClick={() => onMarkRead(message)}
              aria-label="Tandai sudah dibaca"
              className="wf-pill-line px-4 text-xs"
            >
              <MailOpen size={15} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(message)}
            aria-label="Hapus pesan"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

const PER_PAGE = 10;

export default function MessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [delLoading, setDelLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMessages = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await api.get('/admin/messages');
      const data = res.data.data || res.data || [];
      setMessages(data.length > 0 ? data : []);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);
  useEffect(() => { setPage(1); }, [search, filter]);

  const filtered = messages.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.subject || '').toLowerCase().includes(q) ||
      m.body.toLowerCase().includes(q);
    const matchFilter =
      filter === 'all' ? true :
      filter === 'unread' ? !m.is_read :
      filter === 'read' ? m.is_read : true;
    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const unreadCount = messages.filter((m) => !m.is_read).length;

  const handleMarkRead = async (message) => {
    if (message.is_read) return;
    try {
      await api.put(`/admin/messages/${message.id}/read`);
      setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, is_read: true } : m)));
      if (selected?.id === message.id) {
        setSelected((prev) => ({ ...prev, is_read: true }));
      }
    } catch {
      setToast({ type: 'error', message: 'Gagal menandai pesan.' });
    }
  };

  const handleMarkAllRead = async () => {
    const unread = messages.filter((m) => !m.is_read);
    try {
      await Promise.all(unread.map((m) => api.put(`/admin/messages/${m.id}/read`)));
      setMessages((prev) => prev.map((m) => ({ ...m, is_read: true })));
      setToast({ type: 'success', message: 'Semua pesan ditandai sudah dibaca.' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menandai semua pesan.' });
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setDelLoading(true);
    try {
      await api.delete(`/admin/messages/${delTarget.id}`);
      setMessages((prev) => prev.filter((m) => m.id !== delTarget.id));
      if (selected?.id === delTarget.id) setSelected(null);
      setToast({ type: 'success', message: 'Pesan berhasil dihapus.' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menghapus pesan.' });
    } finally {
      setDelLoading(false);
      setDelTarget(null);
    }
  };

  const handleOpenMessage = (message) => {
    setSelected(message);
    handleMarkRead(message);
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[var(--color-border)]">
        <div>
          <p className="wf-label mb-2">
            <b>02</b> Inbox
          </p>
          <h1 className="wf-serif text-4xl text-[var(--color-text)]">
            Messages.
          </h1>
          <p className="text-sm mt-1 text-[var(--color-muted)]">
            {loading ? 'Memuat...' : `${messages.length} total · `}
            {!loading && unreadCount > 0 && (
              <span className="font-semibold text-[var(--color-accent-text)]">{unreadCount} belum dibaca</span>
            )}
            {!loading && unreadCount === 0 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Semua terbaca</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {unreadCount > 0 && (
            <button type="button" onClick={handleMarkAllRead} className="wf-pill-line text-xs">
              <CheckCircle size={13} aria-hidden="true" />
              Tandai Semua Dibaca
            </button>
          )}
          <button
            type="button"
            aria-label="Muat ulang pesan"
            onClick={() => fetchMessages(true)}
            disabled={refreshing}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-current transition-colors disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Pesan', value: messages.length },
          { label: 'Belum Dibaca', value: unreadCount },
          { label: 'Sudah Dibaca', value: messages.length - unreadCount },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-[var(--color-muted)]">{s.label}</span>
              <MessageSquare size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
            </div>
            <div className="wf-serif text-3xl text-[var(--color-text)]">
              {loading ? '...' : s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <label htmlFor="msg-search" className="sr-only">Cari pesan</label>
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-muted)]" aria-hidden="true" />
          <input
            id="msg-search"
            type="text"
            placeholder="Cari pengirim, email, atau isi pesan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-text)] placeholder-[var(--color-muted)]"
          />
          {search && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-text)]"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex gap-1.5 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)]" role="group" aria-label="Filter pesan">
          {[
            { key: 'all', label: 'Semua' },
            { key: 'unread', label: `Belum (${unreadCount})` },
            { key: 'read', label: 'Dibaca' },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 min-h-[36px] rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === f.key
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-fg)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        {loading ? (
          <div role="status" className="divide-y divide-[var(--color-border)]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4 p-5">
                <div className="w-10 h-10 rounded-full animate-pulse flex-shrink-0 bg-[var(--color-border)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 rounded animate-pulse w-2/5 bg-[var(--color-border)]" />
                  <div className="h-3 rounded animate-pulse w-3/4 bg-[var(--color-border)]" />
                </div>
              </div>
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <Mail size={28} className="text-[var(--color-muted)] opacity-50 mb-3" aria-hidden="true" />
            <p className="font-semibold text-[var(--color-text)] mb-1">
              {search ? 'Pesan tidak ditemukan' : 'Belum ada pesan masuk'}
            </p>
            <p className="text-sm text-[var(--color-muted)]">
              {search ? 'Coba kata kunci lain' : 'Pesan dari form contact akan muncul di sini'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {paginated.map((msg) => {
              const initials = msg.name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-4 px-5 py-4 transition-colors group ${
                    !msg.is_read ? 'bg-[var(--color-bg)]' : 'hover:bg-[var(--color-bg)]/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenMessage(msg)}
                    className="flex-1 flex items-start gap-4 text-left min-w-0"
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--color-accent)] text-[var(--color-accent-fg)] wf-serif text-sm flex-shrink-0">
                      {initials || 'M'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className={`text-sm truncate text-[var(--color-text)] ${!msg.is_read ? 'font-bold' : 'font-medium'}`}>
                          {msg.name}
                          {!msg.is_read && (
                            <span className="ml-2 inline-block w-2 h-2 rounded-full bg-[var(--color-accent-text)]" aria-label="Belum dibaca" />
                          )}
                        </span>
                        <span className="text-xs flex-shrink-0 text-[var(--color-muted)]">
                          {msg.created_at}
                        </span>
                      </div>
                      <div className={`text-xs truncate mb-0.5 ${!msg.is_read ? 'font-semibold text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>
                        {msg.subject || '(Tanpa subjek)'}
                      </div>
                      <div className="text-xs truncate text-[var(--color-muted)]">
                        {msg.body}
                      </div>
                    </div>
                  </button>

                  <div className="flex gap-1 flex-shrink-0">
                    {!msg.is_read && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(msg)}
                        aria-label="Tandai dibaca"
                        title="Tandai dibaca"
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg)] transition-colors"
                      >
                        <MailOpen size={14} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDelTarget(msg)}
                      aria-label="Hapus pesan"
                      title="Hapus"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-[var(--color-muted)]">
            {(page - 1) * PER_PAGE + 1} sampai {Math.min(page * PER_PAGE, filtered.length)} dari {filtered.length}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] disabled:opacity-40"
            >
              <ChevronLeft size={14} aria-hidden="true" />
            </button>
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-xs font-semibold border transition-colors ${
                      page === p
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-fg)] border-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    {p}
                  </button>
                );
              }
              if (Math.abs(p - page) === 2) {
                return <span key={p} className="text-xs px-1 flex items-center text-[var(--color-muted)]">...</span>;
              }
              return null;
            })}
            <button
              type="button"
              aria-label="Halaman berikutnya"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] disabled:opacity-40"
            >
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <MessageDetail
        message={selected}
        onClose={() => setSelected(null)}
        onMarkRead={handleMarkRead}
        onDelete={(m) => { setSelected(null); setDelTarget(m); }}
      />
      <DeleteModal
        message={delTarget}
        onConfirm={handleDelete}
        onCancel={() => setDelTarget(null)}
        loading={delLoading}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
