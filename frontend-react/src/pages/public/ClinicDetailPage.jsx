import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Stethoscope,
} from 'lucide-react';
import clinicsApi from '../../services/clinics.api.js';
import RatingStars from '../../components/common/RatingStars.jsx';
import { formatAddress } from '../../utils/formatAddress.js';
import { getApiErrorMessage } from '../../utils/formatters.js';

export function ClinicDetailPage() {
  const { id } = useParams();
  const [clinic, setClinic] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadClinicDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await clinicsApi.getClinicById(id);
        if (!isMounted) return;
        if (res.success && res.data?.clinic) {
          setClinic(res.data.clinic);
          setDoctors(res.data.doctors || []);
        } else {
          setError('Clinic not found');
        }
      } catch (err) {
        if (isMounted) {
          setError(getApiErrorMessage(err, 'Failed to load clinic'));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadClinicDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="bg-neutral-bg min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="bg-white rounded-2xl border border-neutral-border p-8 space-y-4">
            <div className="h-4 w-32 bg-neutral-bg rounded" />
            <div className="h-9 w-80 max-w-full bg-neutral-bg rounded" />
            <div className="h-4 w-96 max-w-full bg-neutral-bg rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-neutral-border p-6 h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !clinic) {
    return (
      <div className="bg-neutral-bg py-24 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-neutral-border p-8 text-center space-y-4">
          <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
            <Building2 className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-neutral-text-primary">Clinic not found</h1>
            <p className="text-sm text-neutral-text-secondary">
              {error || 'The requested clinic could not be located.'}
            </p>
          </div>
          <Link
            to="/clinics"
            className="h-10 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-2 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to clinics</span>
          </Link>
        </div>
      </div>
    );
  }

  const fullAddress = [
    formatAddress(clinic.address, ''),
    clinic.city,
    clinic.state,
    clinic.postalCode,
  ]
    .filter(Boolean)
    .join(', ');

  const departments = Array.from(
    new Set(
      doctors
        .map((d) => {
          const specObj =
            typeof d.specializationId === 'object' && d.specializationId !== null
              ? d.specializationId
              : {};
          return d.specializationName || specObj.name || '';
        })
        .filter(Boolean)
    )
  ).sort();

  const filteredDoctors = doctors.filter((doctor) => {
    if (!selectedDepartment) return true;
    const specObj =
      typeof doctor.specializationId === 'object' && doctor.specializationId !== null
        ? doctor.specializationId
        : {};
    const specName = doctor.specializationName || specObj.name || '';
    return specName === selectedDepartment;
  });

  return (
    <div className="bg-neutral-bg text-neutral-text-primary pb-20">
      {/* Clinic Header */}
      <section className="bg-white border-b border-neutral-border py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            to="/clinics"
            className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-text-secondary hover:text-brand-primary transition-colors duration-150"
          >
            <ArrowLeft
              className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span>All partner clinics</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-medium text-brand-primary">
                  {clinic.city || 'Partner facility'}
                </span>
                <span className="inline-flex items-center gap-2 text-semantic-success font-medium">
                  <span className="w-2 h-2 rounded-full bg-semantic-success" />
                  Verified clinic
                </span>
                <span className="text-neutral-text-secondary tabular-nums">
                  {doctors.length} {doctors.length === 1 ? 'specialist' : 'specialists'}
                </span>
              </div>

              <h1 className="hero-enter text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.02em] text-neutral-text-primary leading-[1.1]">
                {clinic.name}
              </h1>

              {clinic.description && (
                <p className="hero-enter hero-enter-delay-1 text-base text-neutral-text-secondary max-w-2xl leading-7">
                  {clinic.description}
                </p>
              )}

              <div className="flex items-start gap-2 text-sm text-neutral-text-secondary pt-1">
                <MapPin className="w-4 h-4 text-brand-primary shrink-0 mt-1" strokeWidth={1.5} />
                <span>{fullAddress || 'Address available at clinic desk'}</span>
              </div>
            </div>

            {/* Direct Clinic Desk Card */}
            <div className="lg:col-span-4 bg-neutral-bg rounded-2xl border border-neutral-border p-6 space-y-4">
              <div className="pb-3 border-b border-neutral-border flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-text-primary">
                  Clinic desk
                </h2>
                <span className="text-xs text-[#748282]">Direct contact</span>
              </div>

              <div className="space-y-3 text-sm">
                {clinic.contactPhone && (
                  <div className="flex items-center gap-3 tabular-nums">
                    <Phone className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <span className="font-medium text-neutral-text-primary">
                      {clinic.contactPhone}
                    </span>
                  </div>
                )}
                {clinic.contactEmail && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <span className="text-neutral-text-secondary truncate">
                      {clinic.contactEmail}
                    </span>
                  </div>
                )}
                {clinic.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <a
                      href={clinic.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-primary hover:text-brand-primary-hover truncate transition-colors duration-150"
                    >
                      {clinic.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Doctor Roster */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-medium text-neutral-text-primary tracking-[-0.015em]">
              Practicing specialists{' '}
              <span className="text-neutral-text-secondary font-normal tabular-nums">
                ({filteredDoctors.length})
              </span>
            </h2>
            <p className="text-sm text-neutral-text-secondary">
              Select a specialist at {clinic.name} to view consultation timings and book a slot.
            </p>
          </div>

          {departments.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDepartment('')}
                className={`h-8 px-3 rounded-lg text-xs font-medium border transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.98] ${
                  selectedDepartment === ''
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'bg-white text-neutral-text-secondary border-neutral-border hover:border-brand-primary hover:text-neutral-text-primary'
                }`}
              >
                All departments
              </button>
              {departments.map((dept) => {
                const isSelected = selectedDepartment === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDepartment(isSelected ? '' : dept)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium border transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : 'bg-white text-neutral-text-secondary border-neutral-border hover:border-brand-primary hover:text-neutral-text-primary'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-border p-10 text-center space-y-3 max-w-md mx-auto">
            <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
              <Stethoscope className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-semibold text-neutral-text-primary">
              No doctors listed
            </h3>
            <p className="text-sm text-neutral-text-secondary">
              {selectedDepartment
                ? `No specialists found under ${selectedDepartment} at this clinic.`
                : 'This clinic is currently updating its practitioner roster.'}
            </p>
            {selectedDepartment && (
              <button
                type="button"
                onClick={() => setSelectedDepartment('')}
                className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
              >
                Show all departments
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => {
              const docUser =
                typeof doctor.userId === 'object' && doctor.userId !== null ? doctor.userId : {};
              const docSpec =
                typeof doctor.specializationId === 'object' && doctor.specializationId !== null
                  ? doctor.specializationId
                  : {};

              const doctorName = doctor.name || docUser.name || 'Doctor';
              const specName = doctor.specializationName || docSpec.name || 'Medical Specialist';
              const qualificationsText = Array.isArray(doctor.qualifications)
                ? doctor.qualifications.join(', ')
                : doctor.qualifications || 'MBBS, MD';

              return (
                <div
                  key={doctor._id}
                  className="bg-white rounded-2xl border border-neutral-border p-6 flex flex-col justify-between space-y-6 hover:border-brand-primary hover:-translate-y-0.5 transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                        {doctorName
                          .replace(/^Dr\.\s*/i, '')
                          .charAt(0)
                          .toUpperCase() || 'D'}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-semibold text-base text-neutral-text-primary truncate">
                          {doctorName}
                        </h3>
                        <p className="text-sm font-medium text-brand-primary">{specName}</p>
                        <p className="text-xs text-neutral-text-secondary truncate">
                          {qualificationsText}
                          {doctor.yearsExperience ? (
                            <span className="tabular-nums"> &middot; {doctor.yearsExperience} yrs exp</span>
                          ) : null}
                        </p>
                      </div>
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
                      <p className="text-sm text-neutral-text-secondary line-clamp-2 leading-5">
                        {doctor.bio}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Link
                      to={`/doctors/${doctor._id}`}
                      className="h-10 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary flex-1 inline-flex items-center justify-center transition-colors duration-150"
                    >
                      View profile
                    </Link>
                    <Link
                      to={`/doctors/${doctor._id}`}
                      className="group h-10 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-medium flex-1 inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.985]"
                    >
                      <Calendar className="w-4 h-4" strokeWidth={1.5} />
                      <span>Book slot</span>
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

export default ClinicDetailPage;
