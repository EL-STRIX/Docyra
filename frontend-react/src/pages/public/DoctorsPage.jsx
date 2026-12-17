import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Building2, Calendar, Stethoscope, Filter, ArrowRight, Star } from 'lucide-react';

import doctorsApi from '../../services/doctors.api.js';
import specializationsApi from '../../services/specializations.api.js';
import clinicsApi from '../../services/clinics.api.js';
import RatingStars from '../../components/common/RatingStars.jsx';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';
import FetchErrorState from '../../components/common/FetchErrorState.jsx';
import { getApiErrorMessage } from '../../utils/formatters.js';

export function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const query = searchParams.get('query') || '';
  const selectedSpec = searchParams.get('specialization') || '';
  const selectedClinic = searchParams.get('clinicId') || '';
  const minRating = searchParams.get('minRating') || '';

  const matchedSpec = specializations.find(
    (s) => s._id === selectedSpec || s.name.toLowerCase() === selectedSpec.toLowerCase()
  );
  const activeSpecId = matchedSpec ? matchedSpec._id : selectedSpec;

  // Fetch static filter lists once on mount instead of every keystroke
  useEffect(() => {
    let ignore = false;
    async function loadFilterOptions() {
      const [specsRes, clinicsRes] = await Promise.allSettled([
        specializationsApi.getSpecializations(),
        clinicsApi.getClinics(),
      ]);
      if (ignore) return;
      if (specsRes.status === 'fulfilled' && specsRes.value.success) {
        setSpecializations(specsRes.value.data.specializations || []);
      }
      if (clinicsRes.status === 'fulfilled' && clinicsRes.value.success) {
        setClinics(clinicsRes.value.data.clinics || []);
      }
    }
    loadFilterOptions();
    return () => {
      ignore = true;
    };
  }, []);

  const fetchDoctors = useCallback(
    async (isCancelled = () => false) => {
      setLoading(true);
      setLoadError(null);
      try {
        const docsRes = await doctorsApi.getDoctors({
          search: query || undefined,
          specializationId: activeSpecId || selectedSpec || undefined,
          specialization: activeSpecId || selectedSpec || undefined,
          clinicId: selectedClinic || undefined,
          minRating: minRating || undefined,
        });
        if (!isCancelled() && docsRes.success) {
          setDoctors(docsRes.data.doctors || []);
        }
      } catch (err) {
        if (!isCancelled()) {
          setLoadError(getApiErrorMessage(err, 'Unable to load doctors right now.'));
        }
      } finally {
        if (!isCancelled()) {
          setLoading(false);
        }
      }
    },
    [query, selectedSpec, activeSpecId, selectedClinic, minRating]
  );

  useEffect(() => {
    let cancelled = false;
    fetchDoctors(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [fetchDoctors]);

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <section className="pt-12 pb-14 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-text-primary tracking-tight">
            Find Your Doctor & Specialist
          </h1>
          <p className="text-base sm:text-lg text-neutral-text-secondary leading-relaxed max-w-2xl mx-auto">
            Search verified physicians across partner clinics. Select a doctor to view live availability and reserve your slot.
          </p>

          {/* Search bar */}
          <div className="pt-4 max-w-xl mx-auto">
            <div className="relative">
              <Search className="w-5 h-5 text-neutral-text-secondary absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => updateFilter('query', e.target.value)}
                placeholder="Search by doctor name, qualification, or condition..."
                className="w-full pl-12 pr-4 py-3.5 rounded-full bg-white border border-neutral-border text-sm text-neutral-text-primary placeholder:text-neutral-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Top Filter Bar & Doctors Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-border shadow-[0_1px_2px_rgba(26,46,46,0.04)] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            {/* Specialization Filter */}
            <div className="lg:col-span-4 space-y-1.5">
              <label className="text-xs font-medium text-neutral-text-secondary flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                <span>Specialization</span>
              </label>
              <AnimatedSelect
                value={activeSpecId}
                onChange={(val) => updateFilter('specialization', val)}
                ariaLabel="Filter by specialization"
                placeholder="All Specializations"
                buttonClassName="h-10 text-xs bg-neutral-bg"
                options={[
                  { value: '', label: 'All Specializations' },
                  ...specializations.map((s) => ({ value: s._id, label: s.name })),
                ]}
              />
            </div>

            {/* Clinic Filter */}
            <div className="lg:col-span-4 space-y-1.5">
              <label className="text-xs font-medium text-neutral-text-secondary flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                <span>Partner clinic</span>
              </label>
              <AnimatedSelect
                value={selectedClinic}
                onChange={(val) => updateFilter('clinicId', val)}
                ariaLabel="Filter by partner clinic"
                placeholder="All Clinics & Independent"
                buttonClassName="h-10 text-xs bg-neutral-bg"
                options={[
                  { value: '', label: 'All Clinics & Independent' },
                  ...clinics.map((c) => ({
                    value: c._id,
                    label: `${c.name}${c.city ? ` (${c.city})` : ''}`,
                  })),
                ]}
              />
            </div>

            {/* Rating Filter */}
            <div className="lg:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-neutral-text-secondary flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                <span>Minimum rating</span>
              </label>
              <AnimatedSelect
                value={minRating}
                onChange={(val) => updateFilter('minRating', val)}
                ariaLabel="Filter by minimum rating"
                placeholder="Any Rating"
                buttonClassName="h-10 text-xs bg-neutral-bg"
                options={[
                  { value: '', label: 'Any Rating' },
                  { value: '4.5', label: '4.5+ Stars' },
                  { value: '4.0', label: '4.0+ Stars' },
                  { value: '3.5', label: '3.5+ Stars' },
                ]}
              />
            </div>

            {/* Filter Status / Clear */}
            <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-3 h-10">
              {(query || selectedSpec || selectedClinic || minRating) ? (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="w-full lg:w-auto h-10 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                  <span>Clear all</span>
                </button>
              ) : (
                <span className="text-xs text-neutral-text-secondary tabular-nums">
                  <span className="font-semibold text-neutral-text-primary">{doctors.length}</span>{' '}
                  {doctors.length === 1 ? 'doctor' : 'doctors'}
                </span>
              )}
            </div>
          </div>

          {(query || selectedSpec || selectedClinic || minRating) && (
            <div className="pt-3 border-t border-neutral-border flex items-center justify-between text-xs text-neutral-text-secondary tabular-nums">
              <span>
                Showing <span className="font-semibold text-neutral-text-primary">{doctors.length}</span>{' '}
                {doctors.length === 1 ? 'verified doctor' : 'verified doctors'}
              </span>
            </div>
          )}
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-neutral-border p-6 h-64 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="h-12 w-12 bg-neutral-bg rounded-xl" />
                  <div className="h-5 w-1/2 bg-neutral-bg rounded" />
                  <div className="h-4 w-3/4 bg-neutral-bg rounded" />
                </div>
                <div className="h-9 w-full bg-neutral-bg rounded-lg" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <FetchErrorState
            title="Could not load doctors"
            message={loadError}
            onRetry={() => fetchDoctors()}
          />
        ) : doctors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-border p-12 text-center space-y-4 max-w-md mx-auto">
            <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
              <Stethoscope className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-neutral-text-primary">
                No doctors match your search
              </h3>
              <p className="text-xs text-neutral-text-secondary">
                Try adjusting your keywords, specialization, or clinic filters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => {
              const docUser = typeof doctor.userId === 'object' && doctor.userId !== null ? doctor.userId : {};
              const docSpec = typeof doctor.specializationId === 'object' && doctor.specializationId !== null ? doctor.specializationId : {};
              const docClinic = typeof doctor.clinicId === 'object' && doctor.clinicId !== null ? doctor.clinicId : {};

              const doctorName = doctor.name || docUser.name || 'Doctor';
              const specName = doctor.specializationName || docSpec.name || 'Medical Specialist';
              const clinicName = doctor.clinicName || docClinic.name || doctor.clinicAddress || 'Independent Practice';
              const clinicCity = doctor.clinicCity || docClinic.city || '';
              const qualificationsText = Array.isArray(doctor.qualifications)
                ? doctor.qualifications.join(', ')
                : doctor.qualifications || 'MBBS, MD';
              const initialChar =
                doctorName
                  .replace(/^Dr\.\s*/i, '')
                  .charAt(0)
                  .toUpperCase() || 'D';

              return (
                <div
                  key={doctor._id}
                  className="bg-white rounded-2xl border border-neutral-border p-6 flex flex-col justify-between space-y-6 shadow-[0_1px_2px_rgba(26,46,46,0.04)] hover:border-brand-primary/60 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] transition-[border-color,box-shadow] duration-150"
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                        {initialChar}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-semibold text-base text-neutral-text-primary truncate">
                          {doctorName}
                        </h3>
                        <p className="text-xs font-medium text-brand-primary">
                          {specName}
                        </p>
                        <p className="text-xs text-neutral-text-secondary truncate">
                          {qualificationsText}
                          {doctor.yearsExperience ? (
                            <span className="tabular-nums"> &middot; {doctor.yearsExperience} yrs exp</span>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-neutral-text-secondary">
                      <Building2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                      <span className="truncate">
                        {clinicName}{clinicCity ? `, ${clinicCity}` : ''}
                      </span>
                    </div>

                    <div className="pt-3 flex items-center justify-between border-t border-neutral-border text-xs">
                      <RatingStars rating={doctor.avgRating} totalReviews={doctor.totalReviews} />
                      <div className="text-right">
                        <span className="text-[#748282] block">Consultation</span>
                        <span className="font-semibold text-sm text-neutral-text-primary tabular-nums">
                          ₹{Number(doctor.consultationFee || 500).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {doctor.bio && (
                      <p className="text-xs text-neutral-text-secondary line-clamp-2 leading-5">
                        {doctor.bio}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Link
                      to={`/doctors/${doctor._id}`}
                      className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary flex-1 inline-flex items-center justify-center transition-colors duration-150"
                    >
                      View Bio
                    </Link>
                    <Link
                      to={`/doctors/${doctor._id}`}
                      className="group h-9 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-xs flex-1 inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
                    >
                      <Calendar className="w-4 h-4" strokeWidth={1.5} />
                      <span>Book Slot</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default DoctorsPage;
