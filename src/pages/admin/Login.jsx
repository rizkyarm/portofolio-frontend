import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState('idle');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (user) navigate('/admin', { replace: true });
  }, [user, navigate]);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Format email tidak valid';
    if (!form.password.trim()) e.password = 'Password wajib diisi';
    else if (form.password.length < 6) e.password = 'Password minimal 6 karakter';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setStatus('loading');
    setErrMsg('');
    try {
      await login(form.email, form.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setStatus('error');
      setErrMsg(
        err?.friendlyMessage ||
        err?.response?.data?.message ||
        err?.response?.data?.errors?.email?.[0] ||
        'Email atau password salah. Silakan coba lagi.'
      );
    }
  };

  const inputBase =
    'w-full min-h-[44px] pl-11 pr-4 py-3 rounded-xl border text-sm text-[var(--color-text)] ' +
    'placeholder-[var(--color-muted)] bg-[var(--color-surface)] transition-colors';

  return (
    <div className="wf min-h-screen flex bg-[var(--color-bg)] text-[var(--color-text)] overflow-hidden">
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative wf-dusk flex-col justify-between p-12 border-r border-white/10">
        <div>
          <Link to="/" className="wf-serif text-2xl text-[#EBE7E0]">
            Rizki <span className="text-[#D4AD4C]">Portfolio</span>
          </Link>
        </div>

        <div>
          <p className="wf-label text-[#D4AD4C] mb-4">
            <b>01</b> Admin Panel
          </p>
          <h1 className="wf-h2 text-[#EBE7E0] mb-5">
            Kelola arsip portfolio dengan presisi.
          </h1>
          <p className="text-[var(--dim)] leading-relaxed max-w-sm">
            Dashboard terpusat untuk mengelola proyek, keahlian, layanan, profil, dan pesan masuk.
          </p>
        </div>

        <div className="text-xs text-[var(--dim)]">
          © {new Date().getFullYear()} Rizki Aditiya Ramadan
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="lg:hidden flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <Link to="/" className="wf-serif text-xl text-[var(--color-text)]">
            Rizki Aditiya
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Kembali
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] mb-5">
                <Lock size={20} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              </div>
              <h2 className="wf-serif text-3xl text-[var(--color-text)] mb-1">
                Selamat datang.
              </h2>
              <p className="text-[var(--color-muted)] text-sm">
                Masuk ke dashboard admin portfolio Anda.
              </p>
            </div>

            {status === 'error' && (
              <div role="alert" className="flex items-start gap-2.5 bg-red-500/10 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-xl border border-red-500/25 mb-5">
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-text)] mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Mail size={16} className={errors.email ? 'text-red-500' : 'text-[var(--color-muted)]'} aria-hidden="true" />
                  </div>
                  <input
                    id="admin-email"
                    type="email"
                    placeholder="admin@portfolio.com"
                    value={form.email}
                    onChange={update('email')}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    className={`${inputBase} ${errors.email ? 'border-red-500' : 'border-[var(--color-border)]'}`}
                  />
                </div>
                {errors.email && (
                  <p role="alert" className="text-red-600 dark:text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle size={12} aria-hidden="true" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-text)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Lock size={16} className={errors.password ? 'text-red-500' : 'text-[var(--color-muted)]'} aria-hidden="true" />
                  </div>
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Masukkan password"
                    value={form.password}
                    onChange={update('password')}
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    className={`${inputBase} pr-11 ${errors.password ? 'border-red-500' : 'border-[var(--color-border)]'}`}
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    {showPass ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-red-600 dark:text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle size={12} aria-hidden="true" />
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="wf-pill-ink w-full mt-2 disabled:opacity-60"
              >
                {status === 'loading' ? 'Masuk...' : 'Masuk ke Dashboard'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Kembali ke website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
