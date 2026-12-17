import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  ShieldCheck,
  Building2,
  Clock,
  Sparkles,
  ArrowRight,
  HeartPulse,
  Baby,
  Stethoscope,
  Brain,
  CheckCircle2,
  Activity,
  Lock,
  Check,
} from 'lucide-react';
import clinicsApi from '../../services/clinics.api.js';
import specializationsApi from '../../services/specializations.api.js';
import statsApi from '../../services/stats.api.js';
import RatingStars from '../../components/common/RatingStars.jsx';
import { formatAddress } from '../../utils/formatAddress.js';

export function HomePage() {
  const navigate = useNavigate();
  const [specializations, setSpecializations] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [stats, setStats] = useState({
    totalClinics: 3,
    totalDoctors: 3,
    totalAppointments: 1,
    completedAppointments: 1,
    cancelledAppointments: 0,
    slotReliability: '100%',
    totalSlots: 60,
    avgRating: 4.8,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [specsRes, clinicsRes, statsRes] = await Promise.allSettled([
          specializationsApi.getSpecializations(),
          clinicsApi.getClinics({ limit: 6 }),
          statsApi.getPublicStats(),
        ]);

        if (specsRes.status === 'fulfilled' && specsRes.value.success) {
          setSpecializations(specsRes.value.data.specializations || []);
        }
        if (clinicsRes.status === 'fulfilled' && clinicsRes.value.success) {
          setClinics(clinicsRes.value.data.clinics || []);
        }
        if (statsRes.status === 'fulfilled' && statsRes.value?.success && statsRes.value?.data) {
          setStats(statsRes.value.data);
        }
      } catch (err) {
        // Fallback gracefully
      }
    }
    loadData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('query', searchQuery);
    if (selectedSpecialization) params.append('specialization', selectedSpecialization);
    navigate(`/doctors?${params.toString()}`);
  };

  const specIconMap = {
    Cardiology: HeartPulse,
    Dermatology: Sparkles,
    Pediatrics: Baby,
    Orthopedics: Activity,
    'General Medicine': Stethoscope,
    Neurology: Brain,
  };

  const defaultSpecialties = [
    { name: 'Cardiology', description: 'Heart health, diagnostics, and preventive cardiovascular care' },
    { name: 'Dermatology', description: 'Clinical skin health, allergy care, and dermatological treatments' },
    { name: 'Pediatrics', description: 'Newborn care, immunizations, and child wellness consultations' },
    { name: 'Orthopedics', description: 'Joint, spine, fracture, and sports injury care' },
    { name: 'General Medicine', description: 'Primary consultations, metabolic care, and annual checkups' },
    { name: 'Neurology', description: 'Migraine, neuropathy, sleep, and neurological care' },
  ];

  const displaySpecs = specializations.length > 0 ? specializations : defaultSpecialties;

  const fallbackClinics = [
    {
      name: 'Apollo Spectra Specialty Clinic',
      city: 'Bengaluru',
      address: '104, 100 Feet Road, Indiranagar',
      contactPhone: '+91 80 4123 8800',
    },
    {
      name: 'Fortis Aarogya Wellness Clinic',
      city: 'Mumbai',
      address: '42, Linking Road, Bandra West',
      contactPhone: '+91 22 6754 9100',
    },
    {
      name: 'MaxLife MedCenter',
      city: 'New Delhi',
      address: '18, Mandir Marg, Saket',
      contactPhone: '+91 11 4055 7700',
    },
  ];

  const displayClinics = clinics.length > 0 ? clinics.slice(0, 3) : fallbackClinics;

  const patientNotes = [
    {
      name: 'Aarav Patel',
      city: 'Bengaluru',
      comment:
        'Picked a 10:00 cardiology slot and walked in on time. Having the exact fee and doctor qualifications upfront saved two phone calls.',
      clinic: 'Apollo Spectra Specialty Clinic',
    },
    {
      name: 'Priya Nair',
      city: 'Mumbai',
      comment:
        'The calendar invite and 24-hour reminder arrived right after booking. Check-in at the Bandra desk took under two minutes.',
      clinic: 'Fortis Aarogya Wellness Clinic',
    },
    {
      name: 'Rohan Kulkarni',
      city: 'Pune',
      comment:
        'Managing appointments for my parents from one account makes follow-ups straightforward without creating separate logins.',
      clinic: 'Sahyadri Prime Care Center',
    },
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-neutral-text-primary leading-[1.1]">
              Find your clinic. <br />
              <span className="text-brand-primary">Book your care.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-neutral-text-secondary max-w-2xl leading-relaxed">
              Docyra connects you with verified healthcare clinics and leading practitioners. Instant booking with guaranteed slot reservations.
            </p>

            {/* Unified Search Box */}
            <form
              onSubmit={handleSearchSubmit}
              className="w-full max-w-3xl bg-white p-3 sm:p-4 rounded-2xl sm:rounded-full border border-neutral-border shadow-docyra-card hover:shadow-docyra-hover transition-all flex flex-col sm:flex-row items-center gap-3"
            >
              <div className="flex-1 flex items-center gap-3 px-3 w-full">
                <Search className="w-5 h-5 text-neutral-text-secondary shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctors, symptoms, or clinics..."
                  className="w-full bg-transparent text-sm sm:text-base text-neutral-text-primary placeholder:text-neutral-text-secondary focus:outline-none"
                />
              </div>

              <div className="hidden sm:block h-8 w-px bg-neutral-border"></div>

              <div className="flex-1 flex items-center gap-3 px-3 w-full">
                <Building2 className="w-5 h-5 text-neutral-text-secondary shrink-0" />
                <select
                  value={selectedSpecialization}
                  onChange={(e) => setSelectedSpecialization(e.target.value)}
                  className="w-full bg-transparent text-sm sm:text-base text-neutral-text-primary focus:outline-none cursor-pointer"
                >
                  <option value="">All Specializations</option>
                  {displaySpecs.map((spec, i) => (
                    <option key={spec._id || i} value={spec._id || spec.name}>
                      {spec.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn-accent w-full sm:w-auto px-7 py-3 text-sm shrink-0"
              >
                <span>Find Doctors</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-neutral-text-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-neutral-text-primary">
                  {stats.completedAppointments > 0
                    ? `${stats.completedAppointments}${stats.completedAppointments >= 10 ? '+' : ''}`
                    : `${stats.totalAppointments || 0}${stats.totalAppointments >= 10 ? '+' : ''}`}
                </span>{' '}
                Appointments Completed
              </div>
              <div className="flex items-center gap-2">
                <RatingStars rating={stats.avgRating || 4.8} showRating={false} />
                <span className="font-semibold text-neutral-text-primary">
                  {Number(stats.avgRating || 4.8).toFixed(1)}/5
                </span>{' '}
                Patient Satisfaction
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-brand-primary" />
                <span className="font-semibold text-neutral-text-primary">
                  {stats.totalClinics > 0 ? `${stats.totalClinics} Strictly Vetted` : 'Strictly Vetted'}
                </span>{' '}
                {stats.totalClinics > 1 ? 'Clinics' : 'Clinic Model'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How it Works — 3-Step Ledger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-2">
          <p className="text-sm font-medium text-brand-primary">How it works</p>
          <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
            From search to confirmed visit in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-neutral-border">
          <div className="pt-8 md:pr-8 pb-8 md:pb-0 border-b md:border-b-0 md:border-r border-neutral-border space-y-3">
            <div className="flex items-center justify-between text-xs text-[#748282] font-mono tabular-nums">
              <span>01</span>
              <Building2 className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-neutral-text-primary">
              Choose a clinic and specialist
            </h3>
            <p className="text-sm text-neutral-text-secondary leading-6">
              Compare verified medical centers, check qualifications, and see exact consultation fees in INR before booking.
            </p>
          </div>

          <div className="pt-8 md:px-8 pb-8 md:pb-0 border-b md:border-b-0 md:border-r border-neutral-border space-y-3">
            <div className="flex items-center justify-between text-xs text-[#748282] font-mono tabular-nums">
              <span>02</span>
              <Clock className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-neutral-text-primary">
              Pick a live available time
            </h3>
            <p className="text-sm text-neutral-text-secondary leading-6">
              Select any open slot from the doctor&apos;s synchronized schedule. Database-level locking prevents two patients from claiming the same time.
            </p>
          </div>

          <div className="pt-8 md:pl-8 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#748282] font-mono tabular-nums">
              <span>03</span>
              <Calendar className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-neutral-text-primary">
              Receive instant confirmation
            </h3>
            <p className="text-sm text-neutral-text-secondary leading-6">
              Get immediate email confirmation, downloadable calendar invites, and automated 24-hour and 1-hour reminders.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Specializations Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-sm font-medium text-brand-primary">Medical disciplines</p>
            <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
              Explore by specialization
            </h2>
          </div>
          <Link
            to="/specializations"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-primary hover:text-brand-primary-hover transition-colors duration-150"
          >
            <span>View all specializations</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displaySpecs.slice(0, 6).map((spec, i) => {
            const IconComponent = specIconMap[spec.name] || Stethoscope;
            return (
              <Link
                key={spec._id || i}
                to={`/doctors?specialization=${spec._id || spec.name}`}
                className="bg-white rounded-xl border border-neutral-border p-6 flex items-start gap-4 hover:border-brand-primary transition-colors duration-150 group"
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary shrink-0 group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary transition-colors duration-150">
                  <IconComponent className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-semibold text-base text-neutral-text-primary group-hover:text-brand-primary transition-colors duration-150">
                    {spec.name}
                  </h3>
                  <p className="text-sm text-neutral-text-secondary leading-5 line-clamp-2">
                    {spec.description || 'Consult with licensed physicians and specialists.'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Partner Clinics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <p className="text-sm font-medium text-brand-primary">Partner facilities</p>
              <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
                Featured partner clinics
              </h2>
              <p className="text-sm sm:text-base text-neutral-text-secondary">
                Vetted clinics onboarded for clinical governance, hygiene, and specialist coverage.
              </p>
            </div>
            <Link
              to="/clinics"
              className="h-10 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-2 transition-colors duration-150 shrink-0"
            >
              <span>Browse all clinics</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayClinics.map((clinic, index) => (
              <div
                key={clinic._id || index}
                className="rounded-xl border border-neutral-border bg-neutral-bg p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-neutral-text-secondary">
                      {clinic.city || 'India'}
                    </span>
                    <span className="inline-flex items-center gap-2 text-semantic-success font-medium">
                      <span className="w-2 h-2 rounded-full bg-semantic-success" />
                      Active
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-text-primary">
                    {clinic.name}
                  </h3>
                  <p className="text-sm text-neutral-text-secondary leading-5">
                    {formatAddress(clinic.address)}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-border flex items-center justify-between gap-3">
                  <span className="text-xs text-[#748282] tabular-nums">
                    {clinic.contactPhone || 'Verified desk'}
                  </span>
                  <Link
                    to={clinic._id ? `/clinics/${clinic._id}` : '/clinics'}
                    className="text-sm font-medium text-brand-primary hover:text-brand-primary-hover inline-flex items-center gap-2 transition-colors duration-150"
                  >
                    <span>View doctors</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Platform Metrics Band */}
      <section className="bg-brand-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-medium tabular-nums text-white block">
                {stats.totalClinics || 0}
              </span>
              <p className="text-sm text-teal-100/90">Partner clinics</p>
            </div>
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-medium tabular-nums text-white block">
                {stats.totalDoctors || 0}
              </span>
              <p className="text-sm text-teal-100/90">Verified doctors</p>
            </div>
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-medium tabular-nums text-white block">
                {stats.totalSlots || 0}
              </span>
              <p className="text-sm text-teal-100/90">Open slots available</p>
            </div>
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-medium tabular-nums text-brand-accent block">
                {stats.slotReliability || '99.9%'}
              </span>
              <p className="text-sm text-teal-100/90">Slot reliability</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Patient Experience */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-sm font-medium text-brand-primary">Patient experience</p>
          <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
            Built for predictable clinic visits
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {patientNotes.map((t, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-neutral-border p-6 flex flex-col justify-between space-y-6"
            >
              <p className="text-sm text-neutral-text-secondary leading-6">
                {t.comment}
              </p>
              <div className="pt-4 border-t border-neutral-border flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-sm text-neutral-text-primary">{t.name}</h4>
                  <p className="text-xs text-[#748282]">{t.city}</p>
                </div>
                <span className="text-xs text-neutral-text-secondary text-right">
                  {t.clinic}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Platform Standards — Asymmetric Architecture Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-t border-neutral-border pt-16">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm font-medium text-brand-primary">Platform standards</p>
            <h2 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.015em]">
              Why clinics standardize on Docyra
            </h2>
            <p className="text-sm sm:text-base text-neutral-text-secondary leading-6">
              Designed to eliminate scheduling fragmentation, unverified listings, and privacy gaps across outpatient care.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-neutral-border p-6 space-y-2">
              <div className="flex items-center gap-2 text-neutral-text-primary">
                <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <h3 className="font-semibold text-base">Verified clinics only</h3>
              </div>
              <p className="text-sm text-neutral-text-secondary leading-6">
                Every clinic and practitioner is vetted with medical license verification prior to going live.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-neutral-border p-6 space-y-2">
              <div className="flex items-center gap-2 text-neutral-text-primary">
                <Clock className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <h3 className="font-semibold text-base">Atomic slot locking</h3>
              </div>
              <p className="text-sm text-neutral-text-secondary leading-6">
                Database-level transactional isolation guarantees two patients never book the same slot.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-neutral-border p-6 space-y-2">
              <div className="flex items-center gap-2 text-neutral-text-primary">
                <Lock className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <h3 className="font-semibold text-base">Data privacy controls</h3>
              </div>
              <p className="text-sm text-neutral-text-secondary leading-6">
                Self-service data export, erasure requests, and immutable audit trails on clinical record access.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-neutral-border p-6 space-y-2">
              <div className="flex items-center gap-2 text-neutral-text-primary">
                <Check className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <h3 className="font-semibold text-base">Automated visit reminders</h3>
              </div>
              <p className="text-sm text-neutral-text-secondary leading-6">
                Scheduled 24-hour and 1-hour notifications plus instant waitlist alerts when slots reopen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Pre-Footer Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-primary rounded-2xl p-8 sm:p-12 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.015em]">
              Ready to schedule your visit
            </h2>
            <p className="text-sm sm:text-base text-teal-100/90">
              Browse specialists across partner clinics and confirm your slot in under two minutes.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              to="/doctors"
              className="h-11 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.98]"
            >
              <Calendar className="w-4 h-4" strokeWidth={1.5} />
              <span>Book appointment</span>
            </Link>
            <Link
              to="/clinics"
              className="h-11 px-5 rounded-lg border border-white/25 hover:bg-white/10 text-white font-medium text-sm inline-flex items-center justify-center transition-colors duration-150"
            >
              <span>View clinics</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
