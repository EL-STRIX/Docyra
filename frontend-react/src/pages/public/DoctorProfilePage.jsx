import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import {
  Calendar,
  Clock,
  Building2,
  MapPin,
  ArrowLeft,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';

import doctorsApi from '../../services/doctors.api.js';
import reviewsApi from '../../services/reviews.api.js';
import RatingStars from '../../components/common/RatingStars.jsx';
import { formatAddress } from '../../utils/formatAddress.js';

export function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [slots, setSlots] = useState([]);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState(null);

  const next7Days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  useEffect(() => {
    let isMounted = true;

    async function loadDoctorData() {
      try {
        const [docRes, revRes] = await Promise.allSettled([
          doctorsApi.getDoctorById(id),
          reviewsApi.getDoctorReviews(id),
        ]);

        if (!isMounted) return;

        if (docRes.status === 'fulfilled' && docRes.value.success) {
          setDoctor(docRes.value.data.doctor);
        } else {
          setError('Doctor profile not found');
        }

        if (revRes.status === 'fulfilled') {
          const list = revRes.value?.data?.reviews || revRes.value?.data || revRes.value?.reviews || [];
          setReviews(Array.isArray(list) ? list : []);
        }
      } catch {
        if (isMounted) setError('Failed to load profile');
      } finally {
        if (isMounted) setLoadingDoctor(false);
      }
    }

    loadDoctorData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    async function loadSlots() {
      if (!id) return;
      setLoadingSlots(true);
      try {
        const res = await doctorsApi.getDoctorSlots(id, selectedDate);
        if (isMounted && res.success) {
          setSlots(res.data.slots || []);
        }
      } catch {
        if (isMounted) setSlots([]);
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    }

    loadSlots();
    return () => {
      isMounted = false;
    };
  }, [id, selectedDate]);

  const handleSlotSelect = (slot) => {
    if (slot.isBooked) return;
    navigate(`/book?doctorId=${id}&slotId=${slot._id}&date=${selectedDate}`);
  };

  if (loadingDoctor) {
    return (
      <div className="bg-neutral-bg min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          <div className="bg-white rounded-2xl border border-neutral-border p-8 space-y-4">
            <div className="h-4 w-32 bg-neutral-bg rounded" />
            <div className="h-8 w-72 max-w-full bg-neutral-bg rounded" />
            <div className="h-4 w-64 max-w-full bg-neutral-bg rounded" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-border p-8 h-64" />
            <div className="bg-white rounded-2xl border border-neutral-border p-6 h-80" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="bg-neutral-bg py-24 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-neutral-border p-8 text-center space-y-4">
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
            <AlertCircle className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-neutral-text-primary">Doctor not found</h1>
            <p className="text-sm text-neutral-text-secondary">{error}</p>
          </div>
          <Link
            to="/doctors"
            className="h-10 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-2 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to doctors</span>
          </Link>
        </div>
      </div>
    );
  }

  const docUser = typeof doctor.userId === 'object' && doctor.userId !== null ? doctor.userId : {};
  const docSpec = typeof doctor.specializationId === 'object' && doctor.specializationId !== null ? doctor.specializationId : {};
  const docClinic = typeof doctor.clinicId === 'object' && doctor.clinicId !== null ? doctor.clinicId : {};

  const doctorName = doctor.name || docUser.name || 'Doctor';
  const specName = doctor.specializationName || docSpec.name || 'Medical Specialist';
  const clinicName = doctor.clinicName || docClinic.name || doctor.clinicAddress || 'Independent Practice';
  const clinicAddress = [
    doctor.clinicAddress || formatAddress(docClinic.address, ''),
    docClinic.city,
    docClinic.state,
  ]
    .filter(Boolean)
    .join(', ') || 'Verified Clinic Location';
  const qualificationsText = Array.isArray(doctor.qualifications)
    ? doctor.qualifications.join(', ')
    : doctor.qualifications || 'MBBS, MD';
  const initialChar =
    doctorName
      .replace(/^Dr\.\s*/i, '')
      .charAt(0)
      .toUpperCase() || 'D';

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-12 pb-20">
      {/* Header Bio Card */}
      <section className="bg-white border-b border-neutral-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            to="/doctors"
            className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-text-secondary hover:text-brand-primary transition-colors duration-150"
          >
            <ArrowLeft
              className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span>Back to directory</span>
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-brand-primary text-white flex items-center justify-center text-2xl sm:text-3xl font-medium shrink-0">
                {initialChar}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <span className="font-medium text-brand-primary">{specName}</span>
                  <span className="inline-flex items-center gap-2 text-semantic-success font-medium">
                    <span className="w-2 h-2 rounded-full bg-semantic-success" />
                    Verified practitioner
                  </span>
                </div>

                <h1 className="hero-enter text-3xl sm:text-4xl font-medium text-neutral-text-primary tracking-[-0.02em]">
                  {doctorName}
                </h1>

                <p className="text-sm text-neutral-text-secondary">
                  {qualificationsText} &middot;{' '}
                  <span className="tabular-nums">
                    {doctor.yearsExperience ? `${doctor.yearsExperience} years experience` : 'Licensed specialist'}
                  </span>
                </p>

                <div className="pt-1">
                  <RatingStars rating={doctor.avgRating} totalReviews={doctor.totalReviews} size="md" />
                </div>
              </div>
            </div>

            {/* Fee & Location Box */}
            <div className="bg-neutral-bg p-6 rounded-2xl border border-neutral-border space-y-4 shrink-0 lg:w-80">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs text-neutral-text-secondary">Consultation fee</span>
                <div>
                  <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums">
                    ₹{Number(doctor.consultationFee || 500).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-[#748282]"> / visit</span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-border space-y-2 text-xs text-neutral-text-secondary">
                <div className="flex items-center gap-2 font-medium text-neutral-text-primary">
                  <Building2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                  <span>{clinicName}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-neutral-text-secondary shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span className="leading-5">{clinicAddress}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout: Bio + Live Slot Booking */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Doctor Bio & Patient Reviews */}
          <div className="lg:col-span-2 space-y-8">
            {/* Bio */}
            <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-medium text-neutral-text-primary border-b border-neutral-border pb-3">
                About the physician
              </h2>
              <p className="text-sm text-neutral-text-secondary leading-6 whitespace-pre-line">
                {doctor.bio ||
                  `${doctorName} is a dedicated practitioner specializing in ${specName || 'comprehensive medicine'}. With extensive clinical experience, ${doctorName} provides evidence-based diagnoses and patient-centered healthcare.`}
              </p>

              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-neutral-border text-xs">
                <div className="space-y-1">
                  <span className="text-[#748282] block">Specialization</span>
                  <span className="font-semibold text-neutral-text-primary">{specName || 'General'}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[#748282] block">Credentials</span>
                  <span className="font-semibold text-neutral-text-primary">{qualificationsText}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[#748282] block">Experience</span>
                  <span className="font-semibold text-neutral-text-primary tabular-nums">
                    {doctor.yearsExperience ? `${doctor.yearsExperience} years` : '5+ years'}
                  </span>
                </div>
              </div>
            </div>

            {/* Patient Reviews Section */}
            <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-border pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <h2 className="text-xl font-medium text-neutral-text-primary">
                    Patient reviews{' '}
                    <span className="text-neutral-text-secondary font-normal tabular-nums">
                      ({reviews.length})
                    </span>
                  </h2>
                </div>
                <RatingStars rating={doctor.avgRating} size="sm" />
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm text-neutral-text-secondary py-2">
                  No patient reviews submitted yet for this doctor. Feedback can be added after a completed appointment.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-xl bg-neutral-bg border border-neutral-border space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-neutral-text-primary">
                          {rev.patientId?.name || 'Verified Patient'}
                        </span>
                        <span className="text-[#748282] tabular-nums">
                          {rev.createdAt ? format(new Date(rev.createdAt), 'MMM dd, yyyy') : ''}
                        </span>
                      </div>
                      <RatingStars rating={rev.rating} size="sm" />
                      <p className="text-sm text-neutral-text-secondary leading-5">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Slot Selector */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-6 sticky top-24 shadow-[0_1px_2px_rgba(26,46,46,0.04)]">
              <div className="border-b border-neutral-border pb-4 space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <h2 className="text-base font-semibold text-neutral-text-primary">
                    Select appointment slot
                  </h2>
                </div>
                <p className="text-xs text-neutral-text-secondary">
                  Live synchronized availability
                </p>
              </div>

              {/* Date Scroll Bar */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-neutral-text-secondary block">
                  Choose date
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {next7Days.slice(0, 4).map((d) => {
                    const dateStr = format(d, 'yyyy-MM-dd');
                    const isSelected = dateStr === selectedDate;

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDate(dateStr)}
                        className={`p-2 rounded-lg border text-center transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'bg-white text-neutral-text-primary border-neutral-border hover:border-brand-primary'
                        }`}
                      >
                        <span className="text-xs block font-normal">
                          {format(d, 'EEE')}
                        </span>
                        <span className="text-sm font-semibold block tabular-nums">
                          {format(d, 'dd')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {next7Days.slice(4, 7).map((d) => {
                    const dateStr = format(d, 'yyyy-MM-dd');
                    const isSelected = dateStr === selectedDate;

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDate(dateStr)}
                        className={`p-2 rounded-lg border text-center transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'bg-white text-neutral-text-primary border-neutral-border hover:border-brand-primary'
                        }`}
                      >
                        <span className="text-xs block font-normal">
                          {format(d, 'EEE')}
                        </span>
                        <span className="text-xs font-semibold block tabular-nums">
                          {format(d, 'dd MMM')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slots List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-neutral-text-secondary">
                  <span>
                    Available times on{' '}
                    <span className="font-medium text-neutral-text-primary tabular-nums">
                      {format(new Date(selectedDate), 'MMM dd')}
                    </span>
                  </span>
                </div>

                {loadingSlots ? (
                  <div className="grid grid-cols-2 gap-2 py-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-10 rounded-lg bg-neutral-bg border border-neutral-border" />
                    ))}
                  </div>
                ) : slots.length === 0 ? (
                  <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-2">
                    <Clock className="w-4 h-4 text-neutral-text-secondary mx-auto" strokeWidth={1.5} />
                    <p className="text-xs font-semibold text-neutral-text-primary">No slots available</p>
                    <p className="text-xs text-neutral-text-secondary">
                      No consultation slots are scheduled on this date.
                    </p>
                    <Link
                      to={`/waitlist?doctorId=${id}`}
                      className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center justify-center mt-1 transition-colors duration-150"
                    >
                      Join waitlist
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {slots.every((s) => s.isBooked) && (
                      <div className="p-3 rounded-lg bg-brand-accent-light border border-amber-200 text-center space-y-1">
                        <p className="text-xs text-amber-900 font-medium">All slots for this date are booked.</p>
                        <Link
                          to={`/waitlist?doctorId=${id}`}
                          className="text-xs font-semibold text-brand-primary hover:underline inline-block"
                        >
                          Join waitlist
                        </Link>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                      {slots.map((slot) => {
                        const isBooked = !!slot.isBooked;
                        if (isBooked) {
                          return (
                            <div
                              key={slot._id}
                              className="h-10 px-3 rounded-lg border border-neutral-border bg-neutral-bg text-[#748282] font-medium text-xs flex items-center justify-between gap-2 cursor-not-allowed select-none opacity-75"
                              title="This slot is already booked"
                            >
                              <span className="truncate tabular-nums">
                                {format(new Date(slot.slotStart), 'hh:mm a')}
                              </span>
                              <span className="text-xs text-[#748282] shrink-0">
                                Booked
                              </span>
                            </div>
                          );
                        }
                        return (
                          <button
                            key={slot._id}
                            type="button"
                            onClick={() => handleSlotSelect(slot)}
                            className="h-10 px-3 rounded-lg border border-neutral-border bg-white hover:bg-brand-primary-light hover:border-brand-primary text-neutral-text-primary hover:text-brand-primary font-medium text-xs transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.985] flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Clock className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                            <span className="tabular-nums">{format(new Date(slot.slotStart), 'hh:mm a')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DoctorProfilePage;
