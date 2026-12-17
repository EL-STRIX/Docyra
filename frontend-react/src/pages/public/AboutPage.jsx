import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Lock, Clock, Users, ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="pt-12 pb-16 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h1 className="text-4xl sm:text-6xl font-extrabold text-neutral-text-primary tracking-tight">
            Restoring Trust & Simplicity to Healthcare Booking
          </h1>
          <p className="text-lg sm:text-xl text-neutral-text-secondary leading-relaxed">
            Docyra was founded on a singular conviction: booking a medical appointment should never be a lottery of stale directories, ghost slots, or spammy aggregate search.
          </p>
        </div>
      </section>

      {/* The Docyra Problem / Solution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-sm font-medium text-brand-primary">Why Docyra</p>
            <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
              A direct clinic partnership model
            </h2>
            <p className="text-sm sm:text-base text-neutral-text-secondary leading-7">
              Traditional healthcare directories rely on unverified listings scraped without clinic consent, leading to outdated schedules and unexpected cancellations.
            </p>
            <p className="text-sm sm:text-base text-neutral-text-secondary leading-7">
              Docyra partners directly with accredited clinics and their medical rosters. Every schedule is synchronized in real time and protected by database-level locking so a reserved slot belongs to one patient.
            </p>
            <div className="space-y-4 pt-2 border-t border-neutral-border">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-semantic-success shrink-0 mt-1" strokeWidth={1.5} />
                <p className="text-sm text-neutral-text-secondary leading-6">
                  <span className="font-semibold text-neutral-text-primary">Zero ghost bookings:</span>{' '}
                  Every doctor schedule is managed directly by the clinic or practitioner.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-semantic-success shrink-0 mt-1" strokeWidth={1.5} />
                <p className="text-sm text-neutral-text-secondary leading-6">
                  <span className="font-semibold text-neutral-text-primary">Verified credentials:</span>{' '}
                  Practitioners submit medical registration licenses reviewed before joining a clinic roster.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-semantic-success shrink-0 mt-1" strokeWidth={1.5} />
                <p className="text-sm text-neutral-text-secondary leading-6">
                  <span className="font-semibold text-neutral-text-primary">Patient data controls:</span>{' '}
                  Self-service data export, erasure requests, and immutable audit logs.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-2xl border border-neutral-border shadow-[0_1px_2px_rgba(26,46,46,0.04)] space-y-6">
            <h3 className="text-lg font-semibold text-neutral-text-primary border-b border-neutral-border pb-4">
              Core architectural pillars
            </h3>
            <div className="divide-y divide-neutral-border">
              <div className="flex items-start gap-4 py-4 first:pt-0">
                <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary shrink-0">
                  <Clock className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-neutral-text-primary">Atomic transactions</h4>
                  <p className="text-xs text-neutral-text-secondary leading-5">
                    Two-phase locking prevents double-booking under concurrent requests.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 py-4">
                <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary shrink-0">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-neutral-text-primary">Clinic-scoped isolation</h4>
                  <p className="text-xs text-neutral-text-secondary leading-5">
                    Clinic administrators manage their own roster and view only their clinic records.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 py-4">
                <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary shrink-0">
                  <Lock className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-neutral-text-primary">HIPAA and GDPR aligned</h4>
                  <p className="text-xs text-neutral-text-secondary leading-5">
                    Immutable audit logging on sensitive record access with exportable user archives.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 pb-0">
                <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary shrink-0">
                  <Users className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-neutral-text-primary">Family dependent care</h4>
                  <p className="text-xs text-neutral-text-secondary leading-5">
                    Book and manage appointments for children and elderly family members from one account.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-primary rounded-2xl p-8 sm:p-12 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.015em]">
              Healthcare scheduling built on precision
            </h2>
            <p className="text-sm sm:text-base text-teal-100/90">
              Browse verified partner clinics, compare specialist fees upfront, and confirm your visit directly.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              to="/doctors"
              className="group h-11 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
            >
              <span>Find a doctor</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </Link>
            <Link
              to="/contact"
              className="h-11 px-5 rounded-lg border border-white/25 hover:bg-white/10 text-white font-medium text-sm inline-flex items-center justify-center transition-colors duration-150"
            >
              <span>Contact our team</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
