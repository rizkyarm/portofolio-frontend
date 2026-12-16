import { Link } from 'react-router-dom';
import { CheckCircle, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';

const processSteps = [
  {
    num: '01',
    title: 'Diskusi & Brief',
    desc: 'Diskusi kebutuhan, tujuan produk, dan ekspektasi teknis project Anda.',
  },
  {
    num: '02',
    title: 'Proposal & Quote',
    desc: 'Scope pekerjaan, timeline milestone, dan estimasi biaya yang transparan.',
  },
  {
    num: '03',
    title: 'Design & Development',
    desc: 'Pengerjaan bertahap dengan update progress berkala di setiap milestone.',
  },
  {
    num: '04',
    title: 'Revisi & Deliver',
    desc: 'Finalisasi berdasarkan feedback, pengujian, lalu handoff atau deploy ke production.',
  },
];

export default function Services() {
  const {
    data: services = [],
    loading,
    error,
    fromCache,
    refetch,
  } = useApiCache('/services', { initialValue: [] });

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title="Services"
        description="Professional services by Rizki Aditiya Ramadan: web development, mobile app development, video production, and graphic design. Visit rizkiaditiyar.vercel.app."
        path="/services"
      />

      {(fromCache || error) && !loading && (
        <div role="status" className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} className="text-[var(--color-accent-text)]" aria-hidden="true" />
              {error ? 'Backend unreachable. Could not load latest services.' : 'Showing cached services.'}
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
          What I Offer
        </p>
        <h1 className="font-display uppercase text-5xl sm:text-6xl tracking-tight text-[var(--color-text)] mb-3">
          SERVICES
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-2xl leading-relaxed">
          Dari desain hingga deployment, solusi digital yang disesuaikan dengan kebutuhan dan anggaran project Anda.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12">
        {loading ? (
          <div role="status" className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">Loading services...</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-10 text-center">
            <h2 className="text-lg font-semibold text-[var(--color-text)] mb-2">
              Services unavailable
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              {error ? 'Could not reach the backend API.' : 'No services published yet.'}
            </p>
            <button
              type="button"
              onClick={refetch}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-fg)] text-xs font-semibold"
            >
              Retry sync
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const includes = service.includes || [];
              const isFeatured = Boolean(service.featured);
              return (
                <article
                  key={service.id}
                  className={`rounded-lg p-6 flex flex-col justify-between border ${
                    isFeatured
                      ? 'bg-[#4B5320] text-[#F4F5EA] border-[#4B5320]'
                      : 'bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h2 className={`text-lg font-semibold ${isFeatured ? 'text-[#F4F5EA]' : 'text-[var(--color-text)]'}`}>
                        {service.title}
                      </h2>
                      {service.price_range && (
                        <span
                          className={`text-xs font-bold whitespace-nowrap ${
                            isFeatured ? 'text-[#F4F5EA]' : 'text-[var(--color-accent-text)]'
                          }`}
                        >
                          {service.price_range}
                        </span>
                      )}
                    </div>

                    <p className={`text-sm leading-relaxed mb-5 ${isFeatured ? 'text-[#E0E4CB]' : 'text-[var(--color-muted)]'}`}>
                      {service.description}
                    </p>

                    {includes.length > 0 && (
                      <ul className="space-y-2 mb-6">
                        {includes.slice(0, 5).map((item) => (
                          <li
                            key={item}
                            className={`flex items-start gap-2 text-xs ${
                              isFeatured ? 'text-[#E0E4CB]' : 'text-[var(--color-muted)]'
                            }`}
                          >
                            <CheckCircle
                              size={14}
                              className={`mt-0.5 flex-shrink-0 ${
                                isFeatured ? 'text-[#F4F5EA]' : 'text-[var(--color-accent-text)]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <Link
                    to="/contact"
                    className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 ${
                      isFeatured
                        ? 'bg-[#F4F5EA] text-[#14180C]'
                        : 'bg-[var(--color-accent)] text-[var(--color-accent-fg)]'
                    }`}
                  >
                    Inquire about this service
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Workflow Section */}
      <section className="max-w-5xl mx-auto px-6 py-12 border-t border-[var(--color-border)]">
        <h2 className="font-display text-3xl sm:text-4xl text-[var(--color-text)] mb-8">
          Workflow
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {processSteps.map((step) => (
            <div
              key={step.num}
              className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-5"
            >
              <p className="text-xs font-bold text-[var(--color-accent-text)] mb-2">
                {step.num}
              </p>
              <h3 className="text-base font-semibold text-[var(--color-text)] mb-1.5">
                {step.title}
              </h3>
              <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
