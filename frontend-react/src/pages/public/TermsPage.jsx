import { Link } from 'react-router-dom';
import { Clock, FileText, ArrowRight } from 'lucide-react';

const TERMS_SECTIONS = [
  { id: 'overview', num: '01', title: 'Platform services overview' },
  { id: 'scheduling', num: '02', title: 'Appointment scheduling & concurrency' },
  { id: 'cancellation', num: '03', title: 'Cancellation & rescheduling policy' },
  { id: 'practitioners', num: '04', title: 'Practitioner obligations & leave' },
  { id: 'reviews', num: '05', title: 'Reviews & moderation' },
  { id: 'changes', num: '06', title: 'Changes to terms' },
];

export function TermsPage() {
  return (
    <div className="bg-neutral-bg pb-20">
      {/* Header */}
      <section className="bg-white border-b border-neutral-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="hero-enter text-xs font-medium text-brand-primary">
            Version 2.0 · Updated September 2026
          </p>
          <h1 className="hero-enter hero-enter-delay-1 text-3xl sm:text-4xl lg:text-5xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Terms &amp; Conditions
          </h1>
          <p className="hero-enter hero-enter-delay-2 text-sm sm:text-base text-neutral-text-secondary max-w-2xl leading-6">
            Rules governing appointment reservations, cancellations, clinic responsibilities, and
            patient reviews across Docyra.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Index & Cross-Links */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-text-secondary border-b border-neutral-border pb-3">
                <FileText className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                <span>Agreement contents</span>
              </div>

              <nav className="space-y-1">
                {TERMS_SECTIONS.map((sec) => (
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
                  <span className="text-[#748282]">Agreement scope</span>
                  <span className="font-medium text-neutral-text-primary">Patients &amp; Clinics</span>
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
                Data &amp; privacy policy
              </h2>
              <p className="text-xs text-neutral-text-secondary leading-5">
                Review how Docyra secures patient records and supports GDPR Article 20 exports.
              </p>
              <Link
                to="/privacy"
                className="group h-9 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium w-full inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
              >
                <span>Read privacy policy</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </aside>

          {/* Right Terms Clauses */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-neutral-border p-6 sm:p-10 space-y-8 text-sm text-neutral-text-secondary leading-7">
            <section id="overview" className="space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">01</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Platform services overview
                </h2>
              </div>
              <p>
                Docyra operates as a medical appointment reservation platform connecting patients with
                independent medical practitioners and accredited partner clinics. Docyra is not a
                healthcare provider and does not provide medical diagnoses or emergency triage
                services.
              </p>
            </section>

            <section id="scheduling" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">02</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Appointment scheduling &amp; concurrency
                </h2>
              </div>
              <p>When booking a consultation through Docyra:</p>
              <ul className="list-disc list-outside ml-5 space-y-2">
                <li>Reservations are processed atomically to prevent double-booking on a slot.</li>
                <li>
                  You agree to provide accurate details for yourself or registered family dependents.
                </li>
                <li>
                  Appointments remain pending clinic confirmation when a physician uses manual
                  approval mode.
                </li>
              </ul>
            </section>

            <section id="cancellation" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">03</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Cancellation &amp; rescheduling policy
                </h2>
              </div>
              <p>
                To respect physician calendars and release openings quickly for waitlisted
                patients:
              </p>
              <div className="p-4 sm:p-5 rounded-xl bg-neutral-bg border border-neutral-border border-l-4 border-l-brand-primary space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-xs text-neutral-text-primary">
                  <Clock className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <span>24-hour notice window</span>
                </div>
                <p className="text-xs text-neutral-text-secondary leading-5">
                  Patients can cancel or reschedule upcoming appointments up to 24 hours before the
                  scheduled appointment start time without penalty. Changes within 24 hours release
                  the slot immediately and notify the clinic desk.
                </p>
              </div>
            </section>

            <section id="practitioners" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">04</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Practitioner obligations &amp; emergency leave
                </h2>
              </div>
              <p>
                Doctors and partner clinics maintain accurate availability schedules. In the event of
                an urgent clinical emergency, physicians may mark same-day unavailability, which
                releases affected bookings and notifies patients with rebooking options.
              </p>
            </section>

            <section id="reviews" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">05</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Reviews &amp; community moderation
                </h2>
              </div>
              <p>
                Verified reviews may be submitted once per completed consultation. Submissions are
                screened for profanity or defamatory content, and patients may edit a published
                review within 48 hours of submission.
              </p>
            </section>

            <section id="changes" className="space-y-3 pt-6 border-t border-neutral-border">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand-primary tabular-nums">06</span>
                <h2 className="text-lg font-semibold text-neutral-text-primary">
                  Changes to terms
                </h2>
              </div>
              <p>
                Docyra may update these Terms &amp; Conditions periodically. Significant updates are
                versioned so patients can review and re-confirm consent from their Privacy &amp; Data
                settings.
              </p>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TermsPage;
