import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, RefreshCw, WifiOff } from 'lucide-react';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { useChReveal } from '../hooks/useReveal';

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
  const pageRef = useRef(null);
  const {
    data: services = [],
    loading,
    error,
    fromCache,
    refetch,
  } = useApiCache('/services', { initialValue: [] });

  useChReveal(pageRef, `${loading}-${services.length}`);

  return (
    <div ref={pageRef} className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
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

      <section className="relative border-b border-[var(--color-border)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="wf-rv relative z-10 max-w-6xl mx-auto px-6 lg:px-10 pt-14 pb-12">
          <p className="wf-label mb-4">
            <b>02</b> What I Offer
          </p>
          <h1 className="wf-h2 text-[var(--color-text)] mb-4">
            Services.
          </h1>
          <p className="text-base text-[var(--color-muted)] max-w-[48ch] leading-relaxed">
            Dari desain hingga deployment, solusi digital yang disesuaikan dengan kebutuhan dan anggaran project Anda.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
        {loading ? (
          <div role="status" className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">Loading services...</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] h-72 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-10 text-center">
            <h2 className="wf-serif text-2xl text-[var(--color-text)] mb-2">
              Services unavailable
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              {error ? 'Could not reach the backend API.' : 'No services published yet.'}
            </p>
            <button
              type="button"
              onClick={refetch}
              className="wf-pill-ink text-xs"
            >
              Retry sync
            </button>
          </div>
        ) : (
          <div className={`grid grid-cols-1 gap-6 ${services.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
            {services.map((service) => {
              const includes = service.includes || [];
              const isFeatured = Boolean(service.featured);
              return (
                <article
                  key={service.id}
                  className={`rounded-xl p-7 flex flex-col justify-between border ${
                    isFeatured
                      ? 'bg-[#141917] text-[#EBE7E0] border-[#141917]'
                      : 'bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h2 className={`wf-serif text-2xl ${isFeatured ? 'text-[#EBE7E0]' : 'text-[var(--color-text)]'}`}>
                        {service.title}
                      </h2>
                      {service.price_range && (
                        <span
                          className={`text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap ${
                            isFeatured ? 'text-[#D4AD4C]' : 'text-[var(--color-accent-text)]'
                          }`}
                        >
                          {service.price_range}
                        </span>
                      )}
                    </div>

                    <p className={`text-sm leading-relaxed mb-5 ${isFeatured ? 'text-[#EBE7E0]/80' : 'text-[var(--color-muted)]'}`}>
                      {service.description}
                    </p>

                    {includes.length > 0 && (
                      <ul className="space-y-2.5 mb-7">
                        {includes.slice(0, 5).map((item) => (
                          <li
                            key={item}
                            className={`flex items-start gap-2 text-xs ${
                              isFeatured ? 'text-[#EBE7E0]/85' : 'text-[var(--color-muted)]'
                            }`}
                          >
                            <CheckCircle
                              size={14}
                              className={`mt-0.5 flex-shrink-0 ${
                                isFeatured ? 'text-[#D4AD4C]' : 'text-[var(--color-accent-text)]'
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
                    className={isFeatured ? 'wf-pill w-full' : 'wf-pill-ink w-full'}
                  >
                    Inquire about this service
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="wf-night relative py-16 lg:py-24">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="wf-rv relative z-10 max-w-6xl mx-auto px-6 lg:px-10">
          <p className="wf-label mb-3">
            <b>03</b> Process
          </p>
          <h2 className="wf-h2 text-[#EBE7E0] mb-12">
            Workflow.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-[var(--line-cream)] pt-8">
            {processSteps.map((step) => (
              <div key={step.num}>
                <p className="wf-serif text-2xl text-[#D4AD4C] mb-2">
                  {step.num}
                </p>
                <h3 className="text-base font-semibold text-[#EBE7E0] mb-1.5">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--dim)] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
