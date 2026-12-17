import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format, differenceInHours } from 'date-fns';
import {
  Clock,
  XCircle,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  FileText,
  Printer,
  Calendar,
  User,
  Building2,
  MapPin,
  Phone,
  Check,
} from 'lucide-react';
import appointmentsApi from '../../services/appointments.api.js';
import reviewsApi from '../../services/reviews.api.js';
import useSocketEvent from '../../context/useSocketEvent.js';
import useSocket from '../../context/useSocket.js';
import { formatAddress } from '../../utils/formatAddress.js';
import { printPrescriptionSlip, printTestsSlip } from '../../utils/printSlips.js';
import { formatDoctorName, getApiErrorMessage } from '../../utils/formatters.js';
import AppointmentClinicalRecords from '../../components/patient/appointment/AppointmentClinicalRecords.jsx';
import AppointmentReviewSection from '../../components/patient/appointment/AppointmentReviewSection.jsx';

export function AppointmentDetailPage() {
  const { id } = useParams();
  const { addNotification } = useSocket() || {};

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cancellation modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [submittedReview, setSubmittedReview] = useState(null);

  const fetchAppointment = useCallback(async () => {
    try {
      const res = await appointmentsApi.getAppointmentById(id);
      if (res.success) {
        setAppointment(res.data.appointment);
      } else {
        setError('Appointment record not found');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load appointment'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAppointment();
  }, [fetchAppointment]);

  // Real-time listener for status changes
  useSocketEvent('appointment:statusChanged', (payload) => {
    if (payload.appointmentId === id) {
      fetchAppointment();
    }
  });

  const handleCancel = async () => {
    setCancelError(null);
    setCancelling(true);
    try {
      const res = await appointmentsApi.cancelAppointment(id, {
        reason: cancelReason,
        confirmLate: true,
      });
      if (res.success) {
        setCancelModalOpen(false);
        fetchAppointment();
        if (addNotification) {
          const docName = formatDoctorName(appointment?.doctorId, 'your doctor');
          const dateStr = appointment?.slotStart
            ? format(new Date(appointment.slotStart), 'dd MMM yyyy')
            : 'the scheduled date';
          addNotification({
            type: 'appointment:cancelled',
            category: 'appointment',
            title: 'Appointment Cancelled',
            message: `Your appointment with ${docName} on ${dateStr} has been cancelled.`,
            link: '/dashboard',
            actionLabel: 'View Appointments',
            data: { appointmentId: id, ...appointment },
          });
        }
      }
    } catch (err) {
      setCancelError(getApiErrorMessage(err, 'Failed to cancel appointment'));
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError(null);
    setSubmittingReview(true);
    try {
      const res = await reviewsApi.submitReview({
        appointmentId: id,
        doctorId: appointment.doctorId?._id || appointment.doctorId,
        rating: Number(rating),
        comment,
      });
      if (res.success) {
        const created =
          res.data?.review || res.data || { rating, comment, createdAt: new Date().toISOString() };
        setSubmittedReview(created);
        fetchAppointment();
        if (addNotification) {
          const docName = formatDoctorName(appointment?.doctorId, 'the specialist');
          addNotification({
            type: 'review:submitted',
            category: 'review',
            title: 'Review Published',
            message: `Your ${rating}-star feedback for ${docName} has been published.`,
            link: '/reviews',
            actionLabel: 'My Reviews',
          });
        }
      }
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to submit review');
      if (msg.toLowerCase().includes('already been submitted')) {
        fetchAppointment();
      }
      setReviewError(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 pb-16">
        <div className="h-5 w-36 bg-white rounded border border-neutral-border" />
        <div className="h-36 bg-white rounded-2xl border border-neutral-border" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-80 bg-white rounded-2xl border border-neutral-border" />
          <div className="lg:col-span-4 h-72 bg-white rounded-2xl border border-neutral-border" />
        </div>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-neutral-border p-8 text-center space-y-4">
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-neutral-text-primary">
              Appointment not found
            </h1>
            <p className="text-sm text-neutral-text-secondary">{error}</p>
          </div>
          <Link
            to="/dashboard"
            className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Back to appointments</span>
          </Link>
        </div>
      </div>
    );
  }

  const doctorProfile = appointment.doctorId || {};
  const doctorUser =
    typeof doctorProfile.userId === 'object' && doctorProfile.userId !== null
      ? doctorProfile.userId
      : {};
  const rawDoctorName = doctorProfile.name || doctorUser.name || 'Doctor';
  const doctorName = /^dr\.?\s/i.test(rawDoctorName.trim())
    ? rawDoctorName.trim()
    : `Dr. ${rawDoctorName.trim()}`;
  const doctorInitial = doctorName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() || 'D';
  const doctorSpecialization = doctorProfile.specializationId?.name || 'General Practice';
  const clinic = appointment.clinicId || {};
  const clinicAddressStr = [
    formatAddress(clinic.address, doctorProfile.clinicAddress || ''),
    clinic.city,
    clinic.state,
  ]
    .filter(Boolean)
    .join(', ');

  const isDependent =
    appointment.bookedForType === 'dependent' || appointment.bookedFor?.type === 'dependent';
  const dependent = appointment.bookedForId || (isDependent ? appointment.bookedFor : null);
  const patientName =
    appointment.bookedFor?.name || dependent?.name || appointment.patientId?.name || 'Patient';
  const patientPhone =
    appointment.bookedFor?.phone || dependent?.phone || appointment.patientId?.phone || '';
  const patientEmail =
    appointment.bookedFor?.email || dependent?.email || appointment.patientId?.email || '';
  const patientGender =
    appointment.bookedFor?.gender || dependent?.gender || appointment.patientId?.gender || '';
  const patientDob =
    appointment.bookedFor?.dateOfBirth ||
    dependent?.dateOfBirth ||
    appointment.patientId?.dateOfBirth;

  const calculateAge = (dobString) => {
    if (!dobString) return '';
    try {
      const dob = new Date(dobString);
      const diffMs = Date.now() - dob.getTime();
      const ageDate = new Date(diffMs);
      return Math.abs(ageDate.getUTCFullYear() - 1970);
    } catch {
      return '';
    }
  };
  const patientAge = patientDob ? `${calculateAge(patientDob)} yrs` : '';
  const consultationFee = Number(
    appointment.consultationFee ?? doctorProfile.consultationFee ?? 500
  );
  const existingReview = appointment.review || submittedReview;
  const hoursUntilAppointment = differenceInHours(new Date(appointment.slotStart), new Date());
  const isElapsed =
    ['pending', 'confirmed'].includes(appointment.status) &&
    new Date(appointment.slotStart) < new Date();
  const isMissed =
    appointment.cancelledBy === 'system' ||
    appointment.cancellationReason?.toLowerCase()?.includes('missed') ||
    isElapsed;
  const isCancelledOrMissed = appointment.status === 'cancelled' || isElapsed;

  const slotDate = appointment.slotStart ? new Date(appointment.slotStart) : new Date();

  const formatTestStatus = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
      case 'process':
        return 'In progress';
      case 'not_started':
        return 'Not started';
      case 'ordered':
        return 'Ordered';
      default:
        return (status || 'Not started').replace(/_/g, ' ');
    }
  };

  const getTestStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'in_progress':
      case 'process':
        return 'bg-sky-50 text-sky-700 border-sky-200/80';
      case 'not_started':
      case 'ordered':
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200/80';
    }
  };

  const getPaymentStatusDisplay = (status) => {
    if (status === 'completed' || status === 'paid') return 'Paid online';
    if (status === 'refunded') return 'Refunded';
    return 'Pay at clinic';
  };

  const getPaymentStatusBadgeClass = (status) => {
    if (status === 'completed' || status === 'paid') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    }
    if (status === 'refunded') {
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    }
    return 'bg-amber-50 text-amber-800 border-amber-200/80';
  };

  const printMedicines = () => {
    printPrescriptionSlip({
      appointment,
      clinic,
      doctorProfile,
      doctorName,
      doctorSpecialization,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
    });
  };

  const printTests = () => {
    printTestsSlip({
      appointment,
      clinic,
      doctorProfile,
      doctorName,
      doctorSpecialization,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      formatTestStatus,
    });
  };

  const timelineSteps = isCancelledOrMissed
    ? [
        { label: 'Slot booked', done: true },
        { label: isMissed ? 'Slot elapsed (Missed)' : 'Appointment cancelled', error: true },
      ]
    : [
        { label: 'Slot booked', done: true },
        {
          label: 'Confirmed',
          done: ['confirmed', 'completed'].includes(appointment.status),
          active: appointment.status === 'pending',
        },
        {
          label: 'Consultation complete',
          done: appointment.status === 'completed',
        },
      ];

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard"
          className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-text-secondary hover:text-brand-primary transition-colors duration-150"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5"
            strokeWidth={1.5}
          />
          <span>Back to appointments</span>
        </Link>
      </div>

      {/* Top Header & Lifecycle Timeline */}
      <div className="hero-enter bg-white rounded-2xl border border-neutral-border p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-xs text-[#748282] tabular-nums block">
              Appointment #{appointment._id?.slice(-8)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
              Appointment summary
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(appointment.isFollowUp || appointment.previousAppointmentId) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-primary-light text-brand-primary">
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Follow-up visit</span>
              </span>
            )}
            {appointment.status === 'confirmed' && !isElapsed && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Confirmed</span>
              </span>
            )}
            {appointment.status === 'pending' && !isElapsed && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Pending confirmation</span>
              </span>
            )}
            {appointment.status === 'completed' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-bg text-neutral-text-secondary border border-neutral-border">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-text-secondary" />
                <span>Completed</span>
              </span>
            )}
            {isCancelledOrMissed && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                <span>{isMissed ? 'Missed' : 'Cancelled'}</span>
              </span>
            )}

            {appointment.prescription?.medicines?.length > 0 && (
              <button
                type="button"
                onClick={printMedicines}
                className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                title="Print prescribed medicines"
              >
                <Printer className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                <span className="hidden sm:inline">Print prescription</span>
              </button>
            )}
            {appointment.medicalTests?.length > 0 && (
              <button
                type="button"
                onClick={printTests}
                className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                title="Print advised lab tests"
              >
                <Printer className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                <span className="hidden sm:inline">Print lab tests</span>
              </button>
            )}
          </div>
        </div>

        {/* Consultation Lifecycle Timeline */}
        <div className="pt-4 border-t border-neutral-border flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          {timelineSteps.map((step, idx) => (
            <div key={step.label} className="flex items-center gap-2.5 flex-1 last:flex-none">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  step.error
                    ? 'bg-rose-50 border-rose-300 text-rose-600'
                    : step.done
                    ? 'bg-brand-primary border-brand-primary text-white'
                    : step.active
                    ? 'bg-brand-primary-light border-brand-primary text-brand-primary'
                    : 'bg-neutral-bg border-neutral-border text-[#748282]'
                }`}
              >
                {step.error ? (
                  <XCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : step.done ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                )}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  step.error
                    ? 'text-rose-700'
                    : step.done || step.active
                    ? 'text-neutral-text-primary'
                    : 'text-[#748282]'
                }`}
              >
                {step.label}
              </span>
              {idx < timelineSteps.length - 1 && (
                <div
                  className={`hidden sm:block flex-1 h-[2px] rounded-full ${
                    step.done && !step.error ? 'bg-brand-primary/45' : 'bg-neutral-border'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main 2-Column Clinical Content + Sticky Visit Pass */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Unified Visit Overview, Notes, Medicines, Tests & Review */}
        <div className="lg:col-span-8 space-y-6">
          {/* Unified Visit Overview Card (Schedule + Patient + Reason) */}
          <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 space-y-6">
            {/* Schedule Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-16 sm:w-20 py-2.5 rounded-xl bg-brand-primary text-white text-center shrink-0">
                <span className="text-[11px] font-medium text-teal-100 block">
                  {format(slotDate, 'MMM yyyy')}
                </span>
                <span className="text-2xl font-semibold tabular-nums leading-tight block">
                  {format(slotDate, 'dd')}
                </span>
                <span className="text-[11px] text-teal-100 block">{format(slotDate, 'EEE')}</span>
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-neutral-text-primary tabular-nums">
                  <Calendar className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                  <span>
                    {appointment.slotStart
                      ? format(slotDate, 'EEEE, dd MMMM yyyy')
                      : 'Scheduled Date'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-brand-primary tabular-nums">
                  <Clock className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>
                    {appointment.slotStart ? format(slotDate, 'h:mm a') : ''}
                    {appointment.slotEnd
                      ? ` – ${format(new Date(appointment.slotEnd), 'h:mm a')}`
                      : ''}
                  </span>
                </div>
                {clinicAddressStr && (
                  <div className="flex items-start gap-2 text-xs text-neutral-text-secondary">
                    <MapPin className="w-4 h-4 text-[#748282] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{clinicAddressStr}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Patient Details & Reason for Visit Sub-Grid */}
            <div className="pt-5 border-t border-neutral-border grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Patient Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-text-secondary">
                  <User className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <span>Patient details</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-neutral-text-secondary">Attendee</span>
                    <span className="font-semibold text-neutral-text-primary inline-flex items-center gap-2">
                      <span>{patientName}</span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-neutral-bg border border-neutral-border text-neutral-text-secondary">
                        {isDependent ? dependent?.relationship || 'Dependent' : 'Self'}
                      </span>
                    </span>
                  </div>

                  {patientEmail && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-neutral-text-secondary">Email</span>
                      <span className="font-medium text-neutral-text-primary truncate">
                        {patientEmail}
                      </span>
                    </div>
                  )}

                  {patientPhone && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-neutral-text-secondary">Phone</span>
                      <span className="font-medium text-neutral-text-primary tabular-nums">
                        {patientPhone}
                      </span>
                    </div>
                  )}

                  {(patientGender || patientAge) && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-neutral-text-secondary">Gender / Age</span>
                      <span className="font-medium text-neutral-text-primary capitalize tabular-nums">
                        {patientGender || '-'}
                        {patientAge ? ` · ${patientAge}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Reason for Visit & Context */}
              <div className="space-y-3 md:border-l md:border-neutral-border md:pl-6">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-text-secondary">
                  <FileText className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                  <span>Reason for visit</span>
                </div>

                <p className="text-sm text-neutral-text-primary leading-6">
                  {appointment.reasonForVisit || 'General medical consultation'}
                </p>

                {isCancelledOrMissed && appointment.cancellationReason && (
                  <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 text-xs text-rose-800 space-y-0.5">
                    <span className="font-medium block">
                      {isMissed ? 'Attendance note' : 'Cancellation reason'}
                    </span>
                    <span className="text-rose-700">{appointment.cancellationReason}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <AppointmentClinicalRecords
            appointment={appointment}
            onPrintMedicines={printMedicines}
            onPrintTests={printTests}
            formatTestStatus={formatTestStatus}
            getTestStatusBadgeClass={getTestStatusBadgeClass}
          />

          {appointment.status === 'completed' && (
            <AppointmentReviewSection
              existingReview={existingReview}
              rating={rating}
              onRatingChange={setRating}
              comment={comment}
              onCommentChange={setComment}
              reviewError={reviewError}
              submittingReview={submittingReview}
              onSubmit={handleReviewSubmit}
            />
          )}
        </div>

        {/* Right 4 Columns: Sticky Visit Pass & Patient Metadata */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          {/* Physician, Fee & Actions Card */}
          <div className="hero-enter hero-enter-delay-2 bg-white rounded-2xl border border-neutral-border p-6 shadow-[0_8px_24px_rgba(26,46,46,0.05)] space-y-5">
            <div className="flex items-start gap-3.5 border-b border-neutral-border pb-4">
              <div className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                {doctorInitial}
              </div>
              <div className="min-w-0 space-y-0.5">
                <h2 className="text-sm font-semibold text-neutral-text-primary truncate">
                  {doctorName}
                </h2>
                <p className="text-xs font-medium text-brand-primary">{doctorSpecialization}</p>
                {doctorProfile._id && (
                  <Link
                    to={`/doctors/${doctorProfile._id}`}
                    className="group inline-flex items-center gap-1 text-xs font-medium text-neutral-text-secondary hover:text-brand-primary pt-1 transition-colors duration-150"
                  >
                    <span>Doctor profile</span>
                    <ArrowRight
                      className="w-3 h-3 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="text-neutral-text-secondary flex items-center gap-1.5 shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-[#748282]" strokeWidth={1.5} />
                  <span>Clinic</span>
                </span>
                <span className="font-medium text-neutral-text-primary text-right">
                  {clinic.name || doctorProfile.clinicAddress || 'Docyra Clinic'}
                </span>
              </div>

              {clinic.contactPhone && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-text-secondary flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#748282]" strokeWidth={1.5} />
                    <span>Desk</span>
                  </span>
                  <span className="font-medium text-neutral-text-primary tabular-nums">
                    {clinic.contactPhone}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-border">
                <span className="text-neutral-text-secondary">Consultation fee</span>
                <span className="font-semibold text-base text-neutral-text-primary tabular-nums">
                  ₹{consultationFee.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-text-secondary">Payment</span>
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md border ${getPaymentStatusBadgeClass(
                    appointment.paymentStatus
                  )}`}
                >
                  {getPaymentStatusDisplay(appointment.paymentStatus)}
                </span>
              </div>
            </div>

            {/* Primary Actions Stack */}
            <div className="pt-4 border-t border-neutral-border space-y-2.5">
              {appointment.status === 'completed' && (
                <Link
                  to={`/book?doctorId=${doctorProfile._id}&previousAppointmentId=${appointment._id}&followUp=true`}
                  className="w-full h-10 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Book follow-up visit</span>
                </Link>
              )}

              {isCancelledOrMissed && (
                <Link
                  to={`/book?doctorId=${doctorProfile._id}&previousAppointmentId=${appointment._id}&rebook=true`}
                  className="w-full h-10 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Book again</span>
                </Link>
              )}

              {['pending', 'confirmed'].includes(appointment.status) && !isElapsed && (
                <>
                  <Link
                    to={`/book?rescheduleId=${appointment._id}&doctorId=${doctorProfile._id}`}
                    className="w-full h-10 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
                  >
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Reschedule visit</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    className="w-full h-9 px-4 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Cancel appointment</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Cancellation Confirmation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1A2E2E]/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-fadeIn bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 max-w-md w-full space-y-5 shadow-[0_20px_48px_rgba(26,46,46,0.16)]">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-neutral-text-primary">
                  Cancel appointment
                </h3>
                <p className="text-sm text-neutral-text-secondary leading-5">
                  Cancel your visit with{' '}
                  <span className="font-medium text-neutral-text-primary">{doctorName}</span> on{' '}
                  <span className="tabular-nums">
                    {appointment.slotStart
                      ? format(new Date(appointment.slotStart), 'EEE, dd MMM yyyy')
                      : 'the scheduled date'}
                  </span>
                  ?
                </p>
              </div>
            </div>

            {hoursUntilAppointment < 24 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-5">
                <span className="font-semibold block">Within 24 hours</span>
                Confirming will cancel your reservation and release the slot immediately.
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-text-primary block">
                Reason for cancellation (optional)
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Schedule conflict or feeling better"
                className="w-full h-10 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary"
              />
            </div>

            {cancelError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{cancelError}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-border">
              <button
                type="button"
                onClick={() => {
                  setCancelModalOpen(false);
                  setCancelError(null);
                }}
                className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
              >
                Keep appointment
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>{cancelling ? 'Cancelling...' : 'Confirm cancel'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentDetailPage;
