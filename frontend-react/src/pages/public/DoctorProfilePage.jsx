import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import {
  Calendar,
  Clock,
  Building2,
  MapPin,
  ArrowLeft,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  Phone,
  Check,
  Award,
} from 'lucide-react';

import doctorsApi from '../../services/doctors.api.js';
import reviewsApi from '../../services/reviews.api.js';
import RatingStars from '../../components/common/RatingStars.jsx';
import { formatAddress } from '../../utils/formatAddress.js';
import { getApiErrorMessage } from '../../utils/formatters.js';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [timePeriod, setTimePeriod] = useState('all');
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [error, setError] = useState(null);

  const next7Days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  const todayDayOfWeek = new Date().getDay();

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
      } catch (err) {
        if (isMounted) setError(getApiErrorMessage(err, 'Failed to load profile'));
      } finally {
        if (isMounted) setLoadingDoctor(false);
      }
    }

    loadDoctorData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const loadSlots = useCallback(
    async (isCancelled = () => false) => {
      if (!id) return;
      setLoadingSlots(true);
      setSlotsError(null);
      setSelectedSlot(null);
      try {
        const res = await doctorsApi.getDoctorSlots(id, selectedDate);
        if (!isCancelled() && res.success) {
          const fetchedSlots = res.data.slots || [];
          setSlots(fetchedSlots);
          const firstAvailable = fetchedSlots.find((s) => !s.isBooked);
          if (firstAvailable) {
            setSelectedSlot(firstAvailable);
          }
        }
      } catch (err) {
        if (!isCancelled()) {
          setSlots([]);
          setSlotsError(getApiErrorMessage(err, 'Unable to load open slots right now.'));
        }
      } finally {
        if (!isCancelled()) setLoadingSlots(false);
      }
    },
    [id, selectedDate]
  );

  useEffect(() => {
    let isMounted = true;
    loadSlots(() => !isMounted);
    return () => {
      isMounted = false;
    };
  }, [loadSlots]);

  const handleConfirmSlot = () => {
    if (!selectedSlot || selectedSlot.isBooked) return;
    navigate(`/book?doctorId=${id}&slotId=${selectedSlot._id}&date=${selectedDate}`);
  };

  if (loadingDoctor) {
    return (
      <div className="bg-neutral-bg min-h-[70vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          <div className="bg-white rounded-2xl border border-neutral-border p-8 space-y-4">
            <div className="h-4 w-32 bg-neutral-bg rounded" />
            <div className="h-9 w-72 max-w-full bg-neutral-bg rounded" />
            <div className="h-4 w-64 max-w-full bg-neutral-bg rounded" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-neutral-border p-8 h-72" />
            <div className="lg:col-span-5 bg-white rounded-2xl border border-neutral-border p-6 h-96" />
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
  const clinicId = docClinic._id || (typeof doctor.clinicId === 'string' ? doctor.clinicId : null);
  const clinicAddress = [
    doctor.clinicAddress || formatAddress(docClinic.address, ''),
    docClinic.city,
    docClinic.state,
  ]
    .filter(Boolean)
    .join(', ') || 'Verified Clinic Location';

  const qualificationsList = Array.isArray(doctor.qualifications)
    ? doctor.qualifications.filter(Boolean)
    : typeof doctor.qualifications === 'string' && doctor.qualifications.trim()
      ? doctor.qualifications.split(',').map((q) => q.trim()).filter(Boolean)
      : ['MBBS', 'MD'];

  const initialChar =
    doctorName
      .replace(/^Dr\.\s*/i, '')
      .charAt(0)
      .toUpperCase() || 'D';

  const consultationFee = Number(doctor.consultationFee || 500);
  const slotDuration = doctor.slotDurationMinutes || 30;

  const filteredSlots = slots.filter((slot) => {
    if (timePeriod === 'all') return true;
    const hour = new Date(slot.slotStart).getHours();
    if (timePeriod === 'morning') return hour < 12;
    if (timePeriod === 'afternoon') return hour >= 12 && hour < 17;
    if (timePeriod === 'evening') return hour >= 17;
    return true;
  });

  const openSlotsCount = slots.filter((s) => !s.isBooked).length;
  const weeklySchedule = Array.isArray(doctor.weeklySchedule) ? doctor.weeklySchedule : [];

  return (
    <div className="bg-neutral-bg text-neutral-text-primary pb-20">
      {/* 1. Calm Architectural Doctor Header */}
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
            <span>Back to doctors</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Identity */}
            <div className="lg:col-span-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-brand-primary text-white flex items-center justify-center text-2xl sm:text-3xl font-medium shrink-0">
                {initialChar}
              </div>

              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="font-medium text-brand-primary">{specName}</span>
                  <span className="inline-flex items-center gap-1.5 text-semantic-success font-medium">
                    <span className="w-2 h-2 rounded-full bg-semantic-success" />
                    Verified practitioner
                  </span>
                  {doctor.licenseNumber && (
                    <span className="font-mono text-[#748282] tabular-nums">
                      Reg. {doctor.licenseNumber}
                    </span>
                  )}
                </div>

                <h1 className="hero-enter text-3xl sm:text-4xl font-medium text-neutral-text-primary tracking-[-0.02em]">
                  {doctorName}
                </h1>

                <p className="text-sm text-neutral-text-secondary">
                  <span className="tabular-nums">
                    {doctor.yearsExperience ? `${doctor.yearsExperience} years experience` : 'Licensed specialist'}
                  </span>
                  {' '}&middot;{' '}
                  <span className="tabular-nums">{slotDuration} min consultation</span>
                  {doctor.autoAcceptAppointments !== false && ' · Instant confirmation'}
                </p>

                <div className="pt-1">
                  <RatingStars rating={doctor.avgRating} totalReviews={doctor.totalReviews} size="md" />
                </div>
              </div>
            </div>

            {/* Right Practice & Fee Card */}
            <div className="lg:col-span-4 bg-neutral-bg p-6 rounded-2xl border border-neutral-border space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs text-neutral-text-secondary">Consultation fee</span>
                <div>
                  <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums">
                    ₹{consultationFee.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-[#748282]"> / session</span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-border space-y-2 text-xs text-neutral-text-secondary">
                {clinicId ? (
                  <Link
                    to={`/clinics/${clinicId}`}
                    className="group flex items-center justify-between gap-2 font-medium text-neutral-text-primary hover:text-brand-primary transition-colors duration-150"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                      <span className="truncate">{clinicName}</span>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-neutral-text-secondary group-hover:text-brand-primary group-hover:translate-x-0.5 transition-[color,transform] duration-150 shrink-0"
                      strokeWidth={1.5}
                    />
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 font-medium text-neutral-text-primary">
                    <Building2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <span>{clinicName}</span>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-neutral-text-secondary shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span className="leading-5">{clinicAddress}</span>
                </div>

                {docClinic.contactPhone && (
                  <div className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-4 h-4 text-neutral-text-secondary shrink-0" strokeWidth={1.5} />
                    <span>{docClinic.contactPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clinical Overview + Interactive Booking Console */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Clinical Overview, Schedule & Reviews */}
          <div className="lg:col-span-7 space-y-6">
            {/* About & Credentials */}
            <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-neutral-text-primary border-b border-neutral-border pb-3">
                  About the physician
                </h2>
                <p className="text-sm text-neutral-text-secondary leading-7 whitespace-pre-line">
                  {doctor.bio ||
                    `${doctorName} is a dedicated practitioner specializing in ${specName || 'comprehensive medicine'}. With extensive clinical experience, ${doctorName} provides evidence-based diagnoses and patient-centered healthcare.`}
                </p>
              </div>

              {/* Qualifications Badges */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-text-secondary">
                  <Award className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <span>Qualifications &amp; training</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {qualificationsList.map((qual, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-neutral-bg border border-neutral-border text-xs font-medium text-neutral-text-primary"
                    >
                      {qual}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Facts Row */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-neutral-border text-xs">
                <div className="space-y-1">
                  <span className="text-[#748282] block">Department</span>
                  <span className="font-semibold text-neutral-text-primary">{specName}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[#748282] block">Experience</span>
                  <span className="font-semibold text-neutral-text-primary tabular-nums">
                    {doctor.yearsExperience ? `${doctor.yearsExperience} years` : '5+ years'}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[#748282] block">Booking mode</span>
                  <span className="font-semibold text-neutral-text-primary">
                    {doctor.autoAcceptAppointments !== false ? 'Instant confirm' : 'Doctor review'}
                  </span>
                </div>
              </div>
            </div>

            {/* Weekly Clinic Hours */}
            {weeklySchedule.length > 0 && (
              <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-border pb-3">
                  <h2 className="text-lg font-semibold text-neutral-text-primary">
                    Weekly consultation hours
                  </h2>
                  <span className="text-xs text-[#748282] tabular-nums">IST (Asia/Kolkata)</span>
                </div>

                <div className="divide-y divide-neutral-border">
                  {weeklySchedule.map((day) => {
                    const isToday = day.dayOfWeek === todayDayOfWeek;
                    return (
                      <div
                        key={day.dayOfWeek}
                        className={`py-2.5 px-3 -mx-3 rounded-lg flex items-center justify-between text-xs ${
                          isToday ? 'bg-brand-primary-light/60' : ''
                        }`}
                      >
                        <span
                          className={`font-medium ${
                            isToday ? 'text-brand-primary' : 'text-neutral-text-primary'
                          }`}
                        >
                          {DAY_NAMES[day.dayOfWeek]}
                          {isToday && (
                            <span className="ml-2 text-xs font-medium text-brand-primary">
                              (Today)
                            </span>
                          )}
                        </span>
                        <span className="tabular-nums text-neutral-text-secondary">
                          {day.isActive && day.slots?.length > 0
                            ? day.slots.map((s) => `${s.start} – ${s.end}`).join(', ')
                            : 'Closed'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Patient Reviews */}
            <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-border pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <h2 className="text-lg font-semibold text-neutral-text-primary">
                    Patient reviews{' '}
                    <span className="text-neutral-text-secondary font-normal tabular-nums">
                      ({reviews.length})
                    </span>
                  </h2>
                </div>
                <RatingStars rating={doctor.avgRating} size="sm" />
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm text-neutral-text-secondary py-1">
                  No patient reviews submitted yet. Reviews are verified after completed appointments.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="p-4 rounded-xl bg-neutral-bg border border-neutral-border space-y-2"
                    >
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

          {/* Right Column: Interactive Slot Booking Console */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-neutral-border p-6 shadow-[0_8px_24px_rgba(26,46,46,0.06)] space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-border pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-text-primary">
                    Book an appointment
                  </h2>
                  <p className="text-xs text-neutral-text-secondary mt-0.5">
                    Select a date and open time slot
                  </p>
                </div>
                {!loadingSlots && slots.length > 0 && (
                  <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-lg tabular-nums">
                    {openSlotsCount} open
                  </span>
                )}
              </div>

              {/* 7-Day Date Picker Strip */}
              <div className="space-y-2.5">
                <label className="text-xs font-medium text-neutral-text-secondary block">
                  Choose date
                </label>
                <div className="grid grid-cols-7 gap-1.5">
                  {next7Days.map((d, idx) => {
                    const dateStr = format(d, 'yyyy-MM-dd');
                    const isSelected = dateStr === selectedDate;
                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDate(dateStr)}
                        className={`py-2.5 px-1 rounded-xl border text-center transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                          isSelected
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'bg-neutral-bg text-neutral-text-primary border-neutral-border hover:border-brand-primary'
                        }`}
                      >
                        <span
                          className={`text-xs block font-normal ${
                            isSelected ? 'text-teal-100' : 'text-[#748282]'
                          }`}
                        >
                          {idx === 0 ? 'Today' : format(d, 'EEE')}
                        </span>
                        <span className="text-sm font-semibold block tabular-nums mt-0.5">
                          {format(d, 'dd')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time of Day Filter */}
              {!loadingSlots && slots.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'morning', label: 'Morning' },
                      { id: 'afternoon', label: 'Afternoon' },
                      { id: 'evening', label: 'Evening' },
                    ].map((period) => {
                      const active = timePeriod === period.id;
                      return (
                        <button
                          key={period.id}
                          type="button"
                          onClick={() => setTimePeriod(period.id)}
                          className={`h-7 px-2.5 rounded-lg text-xs font-medium border transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'bg-brand-primary text-white border-brand-primary'
                              : 'bg-white text-neutral-text-secondary border-neutral-border hover:border-brand-primary hover:text-neutral-text-primary'
                          }`}
                        >
                          {period.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs text-[#748282] tabular-nums shrink-0">
                    {format(new Date(`${selectedDate}T00:00:00`), 'MMM dd')}
                  </span>
                </div>
              )}

              {/* Slots Grid */}
              <div>
                {loadingSlots ? (
                  <div className="grid grid-cols-3 gap-2 py-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div key={n} className="h-10 rounded-lg bg-neutral-bg border border-neutral-border" />
                    ))}
                  </div>
                ) : slotsError ? (
                  <div className="p-5 rounded-xl bg-rose-50/70 border border-rose-200 text-center space-y-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 mx-auto" strokeWidth={1.5} />
                    <p className="text-xs font-semibold text-neutral-text-primary">
                      Could not load slots
                    </p>
                    <p className="text-xs text-neutral-text-secondary">{slotsError}</p>
                    <button
                      type="button"
                      onClick={() => loadSlots()}
                      className="h-8 px-3 rounded-lg border border-rose-300 bg-white hover:bg-rose-50 text-xs font-medium text-rose-700 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
                    >
                      Try again
                    </button>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="p-6 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-2.5">
                    <Clock className="w-4 h-4 text-neutral-text-secondary mx-auto" strokeWidth={1.5} />
                    <p className="text-xs font-semibold text-neutral-text-primary">No slots available</p>
                    <p className="text-xs text-neutral-text-secondary">
                      No consultation slots are scheduled on this date.
                    </p>
                    <Link
                      to={`/waitlist?doctorId=${id}`}
                      className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center justify-center transition-colors duration-150"
                    >
                      Join waitlist
                    </Link>
                  </div>
                ) : filteredSlots.length === 0 ? (
                  <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-2">
                    <p className="text-xs text-neutral-text-secondary">
                      No slots in this time range.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTimePeriod('all')}
                      className="text-xs font-medium text-brand-primary hover:underline cursor-pointer"
                    >
                      Show all times
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {openSlotsCount === 0 && (
                      <div className="p-3 rounded-lg bg-brand-accent-light border border-amber-200 text-center space-y-1">
                        <p className="text-xs text-amber-900 font-medium">
                          All slots for this date are booked.
                        </p>
                        <Link
                          to={`/waitlist?doctorId=${id}`}
                          className="text-xs font-semibold text-brand-primary hover:underline inline-block"
                        >
                          Join waitlist
                        </Link>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                      {filteredSlots.map((slot) => {
                        const isBooked = !!slot.isBooked;
                        const isSelected = selectedSlot?._id === slot._id;

                        if (isBooked) {
                          return (
                            <div
                              key={slot._id}
                              className="h-10 px-2 rounded-lg border border-neutral-border bg-neutral-bg text-[#9AA6A6] font-medium text-xs flex items-center justify-center line-through cursor-not-allowed select-none"
                              title="Already booked"
                            >
                              <span className="tabular-nums">
                                {format(new Date(slot.slotStart), 'hh:mm a')}
                              </span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slot._id}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`h-10 px-2 rounded-lg border font-medium text-xs transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] flex items-center justify-center gap-1 cursor-pointer ${
                              isSelected
                                ? 'bg-brand-primary text-white border-brand-primary'
                                : 'bg-white text-neutral-text-primary border-neutral-border hover:border-brand-primary hover:bg-brand-primary-light/50'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />}
                            <span className="tabular-nums">
                              {format(new Date(slot.slotStart), 'hh:mm a')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Summary & Confirm CTA */}
              {openSlotsCount > 0 && (
                <div className="pt-4 border-t border-neutral-border space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-text-secondary">
                      {selectedSlot ? (
                        <>
                          Selected:{' '}
                          <span className="font-semibold text-neutral-text-primary tabular-nums">
                            {format(new Date(`${selectedDate}T00:00:00`), 'EEE, dd MMM')} &middot;{' '}
                            {format(new Date(selectedSlot.slotStart), 'hh:mm a')}
                          </span>
                        </>
                      ) : (
                        'Select an open time slot above'
                      )}
                    </span>
                    <span className="font-semibold text-neutral-text-primary tabular-nums">
                      ₹{consultationFee.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!selectedSlot}
                    onClick={handleConfirmSlot}
                    className="group w-full h-11 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                    <span>Continue to Book</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DoctorProfilePage;
