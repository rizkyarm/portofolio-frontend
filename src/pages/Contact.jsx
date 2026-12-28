import { useState, useRef } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import api from '../services/api';
import SEO from '../components/shared/SEO';
import useApiCache from '../hooks/useApiCache';
import { useChReveal } from '../hooks/useReveal';

const serviceOptions = [
  'Web Development',
  'Android App',
  'UI/UX Design',
  'Video Editing',
  'API Backend',
  'Konsultasi IT',
];

const faqs = [
  {
    q: 'Berapa lama respons setelah kirim pesan?',
    a: 'Biasanya dalam 24 jam di hari kerja. Untuk kebutuhan mendesak, hubungi langsung melalui WhatsApp atau email.',
  },
  {
    q: 'Apakah bisa konsultasi teknis awal terlebih dahulu?',
    a: 'Ya, tersedia sesi diskusi awal untuk membahas arsitektur project, tech stack, dan kebutuhan antarmuka.',
  },
  {
    q: 'Apakah melayani pengerjaan remote?',
    a: 'Ya, project pengembangan web dan aplikasi Android dapat dikerjakan secara remote dengan update milestone berkala.',
  },
];

function FormField({ id, label, error, children }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-xs font-semibold text-[var(--color-text)] mb-1.5">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--color-accent-text)] mt-1.5 inline-flex items-center gap-1.5">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function Contact() {
  const pageRef = useRef(null);
  const { data: profile = null } = useApiCache('/profile', {
    transform: (res) => res.data?.data || res.data || null,
    initialValue: null,
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    service: '',
    body: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [openFaq, setOpenFaq] = useState(null);
  useChReveal(pageRef, 'contact');

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Nama wajib diisi';
    } else if (form.name.trim().length < 3) {
      nextErrors.name = 'Nama minimal 3 karakter';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Format email tidak valid (contoh: user@example.com)';
    }

    if (!form.body.trim()) {
      nextErrors.body = 'Pesan wajib diisi';
    } else if (form.body.trim().length < 10) {
      nextErrors.body = 'Pesan minimal 10 karakter';
    } else if (form.body.trim().length > 2000) {
      nextErrors.body = 'Pesan maksimal 2000 karakter';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStatus('loading');

    try {
      const response = await api.post('/messages', {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || form.service || 'Project Inquiry',
        body: form.body.trim(),
      });

      if (response.status === 200 || response.status === 201) {
        setStatus('success');
        setForm({ name: '', email: '', subject: '', service: '', body: '' });
      }
    } catch (error) {
      setStatus('error');
      if (error.response?.status === 422) {
        setErrors(error.response.data?.errors || {});
      }
    }
  };

  const whatsappHref = profile?.phone
    ? `https://wa.me/${profile.phone.replace(/\s+/g, '').replace(/^\+/, '')}`
    : null;

  const inputClass =
    'w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-muted)]';

  return (
    <div ref={pageRef} className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <SEO
        title="Contact"
        description="Get in touch with Rizki Aditiya Ramadan for project inquiries, collaborations, or just to say hello."
        path="/contact"
      />

      <section className="relative border-b border-[var(--color-border)]">
        <div className="wf-lines hidden md:grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="wf-rv relative z-10 max-w-6xl mx-auto px-6 lg:px-10 pt-14 pb-12">
          <p className="wf-label mb-4">
            <b>01</b> Inquiry
          </p>
          <h1 className="wf-h2 text-[var(--color-text)] mb-4">
            Contact.
          </h1>
          <p className="text-base text-[var(--color-muted)] max-w-[48ch] leading-relaxed">
            Ceritakan kebutuhan sistem, aplikasi, atau desain yang ingin Anda bangun.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-2xl text-[var(--color-text)]">
              Direct Channels
            </h2>

            <dl className="divide-y divide-[var(--color-border)] rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] px-5">
              <div className="py-4 flex items-start gap-3">
                <Mail size={16} className="text-[var(--color-accent-text)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Email</dt>
                  <dd className="text-sm font-semibold text-[var(--color-text)] mt-0.5">
                    {profile?.email ? (
                      <a href={`mailto:${profile.email}`} className="hover:underline">
                        {profile.email}
                      </a>
                    ) : (
                      'Available via form'
                    )}
                  </dd>
                </div>
              </div>

              {whatsappHref && (
                <div className="py-4 flex items-start gap-3">
                  <Phone size={16} className="text-[var(--color-accent-text)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[var(--color-muted)]">WhatsApp</dt>
                    <dd className="text-sm font-semibold text-[var(--color-text)] mt-0.5">
                      <a href={whatsappHref} target="_blank" rel="noreferrer" className="hover:underline">
                        {profile.phone}
                      </a>
                    </dd>
                  </div>
                </div>
              )}

              <div className="py-4 flex items-start gap-3">
                <MapPin size={16} className="text-[var(--color-accent-text)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Location</dt>
                  <dd className="text-sm font-semibold text-[var(--color-text)] mt-0.5">
                    {profile?.location || 'Bandar Lampung, Indonesia'}
                  </dd>
                </div>
              </div>
            </dl>

            {/* FAQ Accordion */}
            <div className="pt-4">
              <h2 className="font-display text-2xl text-[var(--color-text)] mb-4">
                FAQ
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.q}
                      className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full min-h-[44px] px-4 py-3 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[var(--color-text)]"
                      >
                        <span>{faq.q}</span>
                        <span className="text-[var(--color-accent-text)] font-bold">
                          {isOpen ? '-' : '+'}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <Motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="overflow-hidden"
                          >
                            <p className="px-4 pb-4 text-xs text-[var(--color-muted)] leading-relaxed border-t border-[var(--color-border)] pt-3">
                              {faq.a}
                            </p>
                          </Motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-2xl text-[var(--color-text)]">
                Send a Message
              </h2>

              {status === 'success' && (
                <Motion.div
                  role="status"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="rounded-md bg-[var(--color-accent)] text-[var(--color-accent-fg)] px-4 py-3 text-sm flex items-center gap-2.5"
                >
                  <CheckCircle size={16} aria-hidden="true" />
                  Pesan berhasil dikirim. Terima kasih, saya akan segera membalas.
                </Motion.div>
              )}

              {status === 'error' && (
                <Motion.div
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="rounded-md border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-text)] flex items-center gap-2.5"
                >
                  <AlertCircle size={16} className="text-[var(--color-accent-text)]" aria-hidden="true" />
                  Gagal mengirim pesan. Periksa input Anda atau coba beberapa saat lagi.
                </Motion.div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="contact-name" label="Your Name" error={errors.name}>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={update('name')}
                    aria-invalid={Boolean(errors.name)}
                    className={inputClass}
                  />
                </FormField>

                <FormField id="contact-email" label="Email Address" error={errors.email}>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={update('email')}
                    aria-invalid={Boolean(errors.email)}
                    className={inputClass}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="contact-service" label="Service Category">
                  <select
                    id="contact-service"
                    value={form.service}
                    onChange={update('service')}
                    className={inputClass}
                  >
                    <option value="">Select a service</option>
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField id="contact-subject" label="Subject">
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="Project subject"
                    value={form.subject}
                    onChange={update('subject')}
                    className={inputClass}
                  />
                </FormField>
              </div>

              <FormField id="contact-body" label="Message" error={errors.body}>
                <textarea
                  id="contact-body"
                  rows={5}
                  placeholder="Describe your project goals, timeline, and requirements..."
                  value={form.body}
                  onChange={update('body')}
                  aria-invalid={Boolean(errors.body)}
                  className="w-full px-4 py-3 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-muted)]"
                />
              </FormField>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="wf-pill-ink disabled:opacity-60"
              >
                <Send size={15} aria-hidden="true" />
                {status === 'loading' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
