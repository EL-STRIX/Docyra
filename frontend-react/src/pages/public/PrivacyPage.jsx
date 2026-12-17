import { Link } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';

const POLICY_SECTIONS = [
  { id: 'collection', num: '01', title: 'Information we collect' },
  { id: 'usage', num: '02', title: 'How your information is used' },
  { id: 'portability', num: '03', title: 'Data portability (GDPR Article 20)' },
  { id: 'security', num: '04', title: 'Security & storage' },
  { id: 'contact', num: '05', title: 'Privacy contact' },
];

export function PrivacyPage() {
  return (
    <div className="bg-neutral-bg pb-20">
      {/* Header */}
      <section className="bg-white border-b border-neutral-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="hero-enter text-xs font-medium text-brand-primary">
            Version 2.0 · Effective September 2026
          </p>
          <h1 className="hero-enter hero-enter-delay-1 text-3xl sm:text-4xl lg:text-5xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Privacy Policy
          </h1>
          <p className="hero-enter hero-enter-delay-2 text-sm sm:text-base text-neutral-text-secondary max-w-2xl leading-6">
            How Docyra collects, protects, and gives patients control over personal and clinical
            scheduling data.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Index & Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-text-secondary border-b border-neutral-border pb-3">
                <Lock className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                <span>Policy contents</span>
              </div>

              <nav className="space-y-1">
                {POLICY_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-neutral-text-secondary hover:text-brand-primary hover:bg-neutral-bg transition-colors duration-150"
                  >
                    <span className="font-mono text-[#748282] tabular-nums">{sec.num}</span>
                    <span>{sec.title}</span>
                  </a>
                ))}
              </nav>

              <div className="pt-4 border-t border-neutral-border space-y-2 text-xs text-neutral-text-secondary">
                <div className="flex items-center justify-between">
                  <span className="text-[#748282]">Standard</span>
                  <span className="font-medium text-neutral-text-primary">GDPR Art. 20 · HIPAA</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#748282]">Document version</span>
                  <span className="font-mono font-medium text-neutral-text-primary tabular-nums">
                    v2.0
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-3">
              <h2 className="text-sm font-semibold text-neutral-text-primary">
                Export your account data
              </h2>
              <p className="text-xs text-neutral-text-secondary leading-5">
                Download a complete JSON archive of your profile, appointments, and audit logs.
              </p>
              <Link
                to="/privacy-data"
                className="group h-9 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium w-full inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
              >
                <span>Open privacy &amp; data</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
              <Link
                to="/terms"
                className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-neutral-text-primary text-xs font-medium w-full inline-flex items-center justify-center transition-colors duration-150"
              >
                Read terms &amp; conditions
              </Link>
            </div>
          </aside>

          {/* Right Policy Clauses */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-neutral-border p-6 sm:p-10 space-y-8 text-sm text-neutral-text-secondary leading-7">
            <div className="p-4 sm:p-5 rounded-xl bg-neutral-bg border border-neutral-border border-l-4 border-l-brand-primary flex items-start gap-3">
              <Lock className="w-4 h-4 text-brand-primary shrink-0 mt-1" strokeWidth={1.5} />
              <p className="text-xs sm:text-sm text-neutral-text-primary leading-6">
                Docyra treats medical and personal records with strict confidentiality. We never sell
                patient contact details or share scheduling history with unauthorized third parties.
              </p>
            </div>

            <section id="collection" className="space-y-3 pt-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">01</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Information we collect
                </h2>
              </div>
              <p>To coordinate clinic bookings and notifications, Docyra collects:</p>
              <ul className="list-disc list-outside ml-5 space-y-2">
                <li>
                  <span className="font-medium text-neutral-text-primary">Account details:</span>{' '}
                  Name, verified email address, phone number, hashed credentials, and optional 2FA
                  secrets.
                </li>
                <li>
                  <span className="font-medium text-neutral-text-primary">Appointment data:</span>{' '}
                  Selected physician, clinic location, consultation slot times, reason for visit,
                  prescriptions, and status updates.
                </li>
                <li>
                  <span className="font-medium text-neutral-text-primary">Family dependents:</span>{' '}
                  Names, relationships, birth dates, and allergy/condition notes added under your
                  profile.
                </li>
                <li>
                  <span className="font-medium text-neutral-text-primary">Security logs:</span> IP
                  addresses, user agents, and audit trails recorded for fraud prevention and
                  compliance.
                </li>
              </ul>
            </section>

            <section id="usage" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">02</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  How your information is used
                </h2>
              </div>
              <p>Collected data is used strictly for:</p>
              <ul className="list-disc list-outside ml-5 space-y-2">
                <li>Reserving and updating atomic appointment slots with partner clinics.</li>
                <li>
                  Sending verification tokens, appointment confirmations, and 24-hour / 1-hour
                  reminders.
                </li>
                <li>
                  Enforcing role-based access control so doctors and clinic staff view only
                  authorized records.
                </li>
                <li>Recording immutable audit logs across sensitive access events.</li>
              </ul>
            </section>

            <section id="portability" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">03</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Data portability (GDPR Article 20)
                </h2>
              </div>
              <p>
                Every registered patient retains ownership of their records. Under GDPR Article 20,
                you can export a structured JSON archive containing your profile, dependents,
                appointments, reviews, and audit logs at any time.
              </p>
              <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-xs text-neutral-text-primary">
                    Download your machine-readable archive
                  </h3>
                  <p className="text-xs text-neutral-text-secondary">
                    Available directly from your Privacy &amp; Data page
                  </p>
                </div>
                <Link
                  to="/privacy-data"
                  className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center justify-center shrink-0 transition-colors duration-150"
                >
                  Go to Privacy &amp; Data
                </Link>
              </div>
            </section>

            <section id="security" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">04</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Security &amp; storage
                </h2>
              </div>
              <p>Docyra safeguards patient and clinic systems with:</p>
              <ul className="list-disc list-outside ml-5 space-y-2">
                <li>
                  12-round bcrypt password hashing with progressive lockout protection after failed
                  attempts.
                </li>
                <li>TOTP-based Two-Factor Authentication (2FA) support across user accounts.</li>
                <li>
                  Strict Content Security Policy (CSP), CSRF protection, and HTTP-only SameSite
                  authentication cookies.
                </li>
              </ul>
            </section>

            <section id="contact" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">05</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">Privacy contact</h2>
              </div>
              <p>
                For privacy questions, data portability inquiries, or account deletion requests,
                contact our Data Privacy Officer at{' '}
                <a
                  href="mailto:privacy@docyra.test"
                  className="text-brand-primary font-medium hover:underline"
                >
                  privacy@docyra.test
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PrivacyPage;
