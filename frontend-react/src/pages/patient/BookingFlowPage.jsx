import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import {
  Building2,
  User,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  Stethoscope,
  RotateCcw,
  Check,
  Search,
  X,
  MapPin,
} from 'lucide-react';
import doctorsApi from '../../services/doctors.api.js';
import clinicsApi from '../../services/clinics.api.js';
import dependentsApi from '../../services/dependents.api.js';
import appointmentsApi from '../../services/appointments.api.js';
import useAuth from '../../context/useAuth.js';
import useSocket from '../../context/useSocket.js';
import { formatAddress } from '../../utils/formatAddress.js';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';
import RatingStars from '../../components/common/RatingStars.jsx';

const formatDrName = (raw) => {
  if (!raw) return 'Doctor';
  return /^dr\.?\s/i.test(raw.trim()) ? raw.trim() : `Dr. ${raw.trim()}`;
};

export function BookingFlowPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { addNotification } = useSocket() || {};

  const queryDoctorId = searchParams.get('doctorId');
  const querySlotId = searchParams.get('slotId');
  const queryDate = searchParams.get('date');
  const queryPreviousAppointmentId =
    searchParams.get('previousAppointmentId') || searchParams.get('followUpId');
  const queryRescheduleId = searchParams.get('rescheduleId');
  const queryIsRebook = searchParams.get('rebook') === 'true';

  // Master lists
  const [allDoctors, setAllDoctors] = useState([]);
  const [allClinics, setAllClinics] = useState([]);
  const [dependents, setDependents] = useState([]);
  const [selectedClinicFilter, setSelectedClinicFilter] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');

  // Follow-up context state
  const [previousAppointment, setPreviousAppointment] = useState(null);

  // Reschedule context state
  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);

  // Current booking selections
  const [selectedDoctorId, setSelectedDoctorId] = useState(queryDoctorId || '');
  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(queryDate || format(new Date(), 'yyyy-MM-dd'));
  const [slots, setSlots] = useState([]);
  const [timePeriod, setTimePeriod] = useState('all');
  const [selectedSlotId, setSelectedSlotId] = useState(querySlotId || '');
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Patient & consultation details
  const [bookedForType, setBookedForType] = useState('self');
  const [selectedDependentId, setSelectedDependentId] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Flow control & state
  const [currentStep, setCurrentStep] = useState(
    queryRescheduleId ? (querySlotId ? 3 : 1) : queryDoctorId && querySlotId ? 2 : 1
  );
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);
  const [error, setError] = useState(null);

  // Next 10 days for date picker
  const availableDates = Array.from({ length: 10 }, (_, i) => addDays(new Date(), i));

  // 1. Initial Load: Load all doctors, clinics, and dependents
  useEffect(() => {
    async function loadInitialData() {
      setLoadingInitial(true);
      setError(null);
      try {
        const [docsRes, clinicsRes, depsRes] = await Promise.allSettled([
          doctorsApi.getDoctors({ limit: 500, all: true }),
          clinicsApi.getClinics(),
          dependentsApi.getDependents(),
        ]);

        if (docsRes.status === 'fulfilled' && docsRes.value.success) {
          setAllDoctors(docsRes.value.data.doctors || []);
        }
        if (clinicsRes.status === 'fulfilled' && clinicsRes.value.success) {
          setAllClinics(clinicsRes.value.data.clinics || []);
        }
        if (depsRes.status === 'fulfilled' && depsRes.value.success) {
          setDependents(depsRes.value.data.dependents || []);
        }
      } catch {
        setError('Failed to load clinic and doctor directory.');
      } finally {
        setLoadingInitial(false);
      }
    }
    loadInitialData();
  }, []);

  // 2. Load Doctor Details when selectedDoctorId changes
  useEffect(() => {
    if (!selectedDoctorId) {
      setDoctor(null);
      setSlots([]);
      setSelectedSlot(null);
      setSelectedSlotId('');
      return;
    }

    async function fetchDoctor() {
      try {
        const res = await doctorsApi.getDoctorById(selectedDoctorId);
        if (res.success) {
          setDoctor(res.data.doctor);
        } else {
          setError('Selected doctor could not be loaded.');
        }
      } catch {
        setError('Failed to fetch doctor details.');
      }
    }
    fetchDoctor();
  }, [selectedDoctorId]);

  // Load prior appointment if this is a follow-up booking
  useEffect(() => {
    if (!queryPreviousAppointmentId) return;
    async function loadPriorAppointment() {
      try {
        const res = await appointmentsApi.getAppointmentById(queryPreviousAppointmentId);
        if (res.success && res.data.appointment) {
          const prev = res.data.appointment;
          setPreviousAppointment(prev);

          const prevDocId = typeof prev.doctorId === 'object' ? prev.doctorId?._id : prev.doctorId;
          if (prevDocId) {
            setSelectedDoctorId(prevDocId);
          }

          if (prev.clinicId) {
            const prevClinicId =
              typeof prev.clinicId === 'object' ? prev.clinicId?._id : prev.clinicId;
            if (prevClinicId) {
              setSelectedClinicFilter(prevClinicId);
            }
          }

          if (prev.bookedForType === 'dependent' && prev.bookedForId) {
            setBookedForType('dependent');
            const depId =
              typeof prev.bookedForId === 'object' ? prev.bookedForId?._id : prev.bookedForId;
            setSelectedDependentId(depId || '');
          } else {
            setBookedForType('self');
          }

          const isRebook = queryIsRebook || prev.status === 'cancelled';
          const origReason = prev.reasonForVisit || 'Medical Consultation';
          setReasonForVisit((prevVal) => {
            if (prevVal) return prevVal;
            if (isRebook) return origReason;
            return origReason.toLowerCase().startsWith('follow-up')
              ? origReason
              : `Follow-up: ${origReason}`;
          });

          if (prev.prescription?.followUpDate) {
            const parsed = new Date(prev.prescription.followUpDate);
            if (!isNaN(parsed.getTime()) && parsed >= new Date()) {
              setSelectedDate(format(parsed, 'yyyy-MM-dd'));
            }
          }
        }
      } catch (err) {
        console.error('Failed to load prior appointment for follow up:', err);
      }
    }
    loadPriorAppointment();
  }, [queryPreviousAppointmentId, queryIsRebook]);

  // Load appointment if this is a reschedule flow
  useEffect(() => {
    if (!queryRescheduleId) return;
    async function loadRescheduleAppointment() {
      try {
        const res = await appointmentsApi.getAppointmentById(queryRescheduleId);
        if (res.success && res.data.appointment) {
          const appt = res.data.appointment;
          setRescheduleAppointment(appt);

          const docId = typeof appt.doctorId === 'object' ? appt.doctorId?._id : appt.doctorId;
          if (docId) {
            setSelectedDoctorId(docId);
          }

          if (appt.clinicId) {
            const cId = typeof appt.clinicId === 'object' ? appt.clinicId?._id : appt.clinicId;
            if (cId) {
              setSelectedClinicFilter(cId);
            }
          }

          if (appt.bookedForType === 'dependent' && appt.bookedForId) {
            setBookedForType('dependent');
            const depId =
              typeof appt.bookedForId === 'object' ? appt.bookedForId?._id : appt.bookedForId;
            setSelectedDependentId(depId || '');
          } else {
            setBookedForType('self');
          }

          if (appt.reasonForVisit) {
            setReasonForVisit(appt.reasonForVisit);
          }
        }
      } catch (err) {
        console.error('Failed to load appointment for rescheduling:', err);
        setError('Failed to load original appointment for rescheduling.');
      }
    }
    loadRescheduleAppointment();
  }, [queryRescheduleId]);

  // 3. Load Slots when selectedDoctorId or selectedDate changes
  const fetchSlots = useCallback(async () => {
    if (!selectedDoctorId || !selectedDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    try {
      const res = await doctorsApi.getDoctorSlots(selectedDoctorId, selectedDate);
      if (res.success) {
        const availableSlots = res.data.slots || [];
        setSlots(availableSlots);

        if (selectedSlotId) {
          const match = availableSlots.find((s) => s._id === selectedSlotId);
          if (match && !match.isBooked) {
            setSelectedSlot(match);
          } else if (match && match.isBooked) {
            setSelectedSlotId('');
            setSelectedSlot(null);
          }
        }
      } else {
        setSlots([]);
      }
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [selectedDoctorId, selectedDate, selectedSlotId]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleSelectDoctor = (doc) => {
    setSelectedDoctorId(doc._id);
    setSelectedSlotId('');
    setSelectedSlot(null);
    setError(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('doctorId', doc._id);
      next.delete('slotId');
      return next;
    });
  };

  const handleSelectSlot = (slot) => {
    if (slot.isBooked) return;
    setSelectedSlotId(slot._id);
    setSelectedSlot(slot);
    setError(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('doctorId', selectedDoctorId);
      next.set('slotId', slot._id);
      next.set('date', selectedDate);
      return next;
    });
  };

  const docUser = typeof doctor?.userId === 'object' && doctor?.userId !== null ? doctor.userId : {};
  const doctorName = formatDrName(doctor?.name || docUser?.name || 'Selected Doctor');
  const spec =
    typeof doctor?.specializationId === 'object' && doctor?.specializationId !== null
      ? doctor.specializationId
      : { name: doctor?.specializationName };
  const clinic =
    typeof doctor?.clinicId === 'object' && doctor?.clinicId !== null
      ? doctor.clinicId
      : { name: doctor?.clinicName };

  const handleBookingSubmit = async () => {
    if (!selectedDoctorId || !selectedSlotId) {
      setError('Please select both a doctor and an appointment time slot.');
      setCurrentStep(1);
      return;
    }

    if (bookedForType === 'dependent' && !selectedDependentId) {
      setError('Please select a family dependent profile.');
      setCurrentStep(2);
      return;
    }

    setError(null);
    setBookingInProgress(true);

    try {
      if (queryRescheduleId) {
        const res = await appointmentsApi.rescheduleAppointment(queryRescheduleId, {
          slotId: selectedSlotId,
        });

        if (res.success) {
          setConfirmedAppointment(res.data.appointment);
          setCurrentStep(4);
          if (addNotification) {
            const apptDoc = res.data.appointment;
            const formattedDate = selectedSlot?.slotStart
              ? format(new Date(selectedSlot.slotStart), 'EEE, dd MMM yyyy')
              : 'scheduled date';
            const formattedTime = selectedSlot?.slotStart
              ? format(new Date(selectedSlot.slotStart), 'hh:mm a')
              : '';
            addNotification({
              type: 'appointment:rescheduled',
              category: 'appointment',
              title: 'Appointment Rescheduled',
              message: `Your appointment with Dr. ${doctorName.replace(/^Dr\.\s*/i, '')} has been rescheduled to ${formattedDate}${
                formattedTime ? ` at ${formattedTime}` : ''
              }.`,
              link: `/appointments/${apptDoc._id}`,
              actionLabel: 'View Details',
              data: { appointmentId: apptDoc._id, ...apptDoc },
            });
          }
        }
        return;
      }

      const payload = {
        doctorId: selectedDoctorId,
        slotId: selectedSlotId,
        bookedForType,
        bookedForId: bookedForType === 'dependent' ? selectedDependentId : undefined,
        reasonForVisit: reasonForVisit.trim() || 'General Medical Consultation',
        previousAppointmentId: queryPreviousAppointmentId || undefined,
      };

      const res = await appointmentsApi.bookAppointment(payload);
      if (res.success) {
        setConfirmedAppointment(res.data.appointment);
        setCurrentStep(4);
        if (addNotification) {
          const apptDoc = res.data.appointment;
          const formattedDate = selectedSlot?.slotStart
            ? format(new Date(selectedSlot.slotStart), 'EEE, dd MMM yyyy')
            : 'scheduled date';
          const formattedTime = selectedSlot?.slotStart
            ? format(new Date(selectedSlot.slotStart), 'hh:mm a')
            : '';
          addNotification({
            type: 'appointment:created',
            category: 'appointment',
            title: 'Appointment Booked',
            message: `Your appointment with Dr. ${doctorName.replace(/^Dr\.\s*/i, '')} on ${formattedDate}${
              formattedTime ? ` at ${formattedTime}` : ''
            } is confirmed.`,
            link: `/appointments/${apptDoc._id}`,
            actionLabel: 'View Details',
            data: { appointmentId: apptDoc._id, ...apptDoc },
          });
        }
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          'This slot was just reserved by another patient. Please pick another available time.'
        );
        setCurrentStep(1);
        fetchSlots();
      } else {
        setError(
          err.response?.data?.error?.message ||
            (queryRescheduleId
              ? 'Failed to reschedule appointment. Please try again.'
              : 'Appointment reservation failed. Please try again.')
        );
      }
    } finally {
      setBookingInProgress(false);
    }
  };

  // Filter doctors by clinic + search
  const normalizedDocQuery = doctorSearch.trim().toLowerCase();
  const filteredDoctors = allDoctors.filter((d) => {
    if (selectedClinicFilter) {
      const cId = typeof d.clinicId === 'object' ? d.clinicId?._id : d.clinicId;
      if (cId !== selectedClinicFilter) return false;
    }
    if (!normalizedDocQuery) return true;
    const u = typeof d.userId === 'object' && d.userId !== null ? d.userId : {};
    const name = (d.name || u.name || '').toLowerCase();
    const s =
      typeof d.specializationId === 'object' && d.specializationId !== null
        ? d.specializationId
        : {};
    const specLabel = (d.specializationName || s.name || '').toLowerCase();
    const c = typeof d.clinicId === 'object' && d.clinicId !== null ? d.clinicId : {};
    const clinicLabel = (d.clinicName || c.name || d.clinicAddress || '').toLowerCase();
    return (
      name.includes(normalizedDocQuery) ||
      specLabel.includes(normalizedDocQuery) ||
      clinicLabel.includes(normalizedDocQuery)
    );
  });

  const filteredSlots = slots.filter((slot) => {
    if (timePeriod === 'all') return true;
    const hour = new Date(slot.slotStart).getHours();
    if (timePeriod === 'morning') return hour < 12;
    if (timePeriod === 'afternoon') return hour >= 12 && hour < 17;
    if (timePeriod === 'evening') return hour >= 17;
    return true;
  });

  const openSlotsCount = slots.filter((s) => !s.isBooked).length;
  const selectedDependent = dependents.find((d) => d._id === selectedDependentId);
  const consultationFee = Number(doctor?.consultationFee || 500);
  const slotDuration = doctor?.slotDurationMinutes || 30;
  const clinicFullAddress = [
    formatAddress(clinic.address, doctor?.clinicAddress || ''),
    clinic.city,
    clinic.state,
  ]
    .filter(Boolean)
    .join(', ');

  const clinicOptions = [
    { value: '', label: `All partner clinics (${allClinics.length})` },
    ...allClinics.map((c) => ({
      value: c._id,
      label: `${c.name}${c.city ? ` (${c.city})` : ''}`,
    })),
  ];

  const dependentOptions = [
    { value: '', label: 'Select family member' },
    ...dependents.map((dep) => ({
      value: dep._id,
      label: `${dep.name} (${dep.relationship})`,
    })),
  ];

  if (loadingInitial) {
    return (
      <div className="space-y-6 pb-16">
        <div className="h-14 bg-white rounded-2xl border border-neutral-border" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-96 bg-white rounded-2xl border border-neutral-border" />
          <div className="lg:col-span-4 h-72 bg-white rounded-2xl border border-neutral-border" />
        </div>
      </div>
    );
  }

  const isReschedule = Boolean(queryRescheduleId);
  const steps = isReschedule
    ? [
        { id: 1, num: 1, label: 'New date & slot' },
        { id: 3, num: 2, label: 'Confirm reschedule' },
      ]
    : [
        { id: 1, num: 1, label: 'Doctor & slot' },
        { id: 2, num: 2, label: 'Patient details' },
        { id: 3, num: 3, label: 'Confirm' },
      ];

  return (
    <div className="space-y-6 pb-16">
      {/* Step Progress Bar */}
      <div className="hero-enter bg-white px-5 py-4 rounded-2xl border border-neutral-border flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const isDone = currentStep > step.id;
          const isActive = currentStep === step.id;
          return (
            <div key={step.id} className="flex items-center gap-2 sm:gap-3 flex-1 last:flex-none">
              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold tabular-nums transition-colors duration-150 ${
                    isActive
                      ? 'bg-brand-primary text-white'
                      : isDone
                      ? 'bg-brand-primary-light text-brand-primary border border-brand-primary/30'
                      : 'bg-neutral-bg text-[#748282] border border-neutral-border'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : step.num}
                </div>
                <span
                  className={`text-xs sm:text-sm font-medium whitespace-nowrap ${
                    isActive || isDone ? 'text-neutral-text-primary' : 'text-[#748282]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`hidden sm:block flex-1 h-[2px] rounded-full transition-colors duration-150 ${
                    isDone ? 'bg-brand-primary/45' : 'bg-neutral-border'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Reschedule In-Place Notice */}
      {rescheduleAppointment && currentStep < 4 && (
        <div className="p-5 rounded-2xl bg-white border border-neutral-border border-l-4 border-l-brand-accent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-amber-800">Reschedule in place</span>
                <span className="font-mono text-[#748282] tabular-nums">
                  #{rescheduleAppointment._id?.slice(-8)}
                </span>
              </div>
              <h2 className="text-sm font-semibold text-neutral-text-primary">
                Reschedule consultation with {doctorName}
              </h2>
              <p className="text-xs text-neutral-text-secondary leading-5">
                Patient profile (
                {rescheduleAppointment.bookedForType === 'dependent'
                  ? 'Family dependent'
                  : 'Self'}
                ), doctor, and clinic remain unchanged. Only the date and time slot will update.
              </p>
            </div>
          </div>

          <Link
            to={`/appointments/${rescheduleAppointment._id}`}
            className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-neutral-text-primary text-xs font-medium inline-flex items-center self-start sm:self-center shrink-0 whitespace-nowrap transition-colors duration-150"
          >
            Cancel &amp; return
          </Link>
        </div>
      )}

      {/* Follow-up / Rebooking Continuity Notice */}
      {previousAppointment && currentStep < 4 && (
        <div className="p-5 rounded-2xl bg-white border border-neutral-border border-l-4 border-l-brand-primary flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-brand-primary">
                  {previousAppointment.status === 'cancelled' || queryIsRebook
                    ? 'Rebooking prior visit'
                    : 'Follow-up care'}
                </span>
                <span className="font-mono text-[#748282] tabular-nums">
                  Visit #{previousAppointment._id?.slice(-8)}
                </span>
              </div>
              <h2 className="text-sm font-semibold text-neutral-text-primary">
                {previousAppointment.status === 'cancelled' || queryIsRebook
                  ? `Rebooking with ${doctorName}`
                  : `Follow-up visit with ${doctorName}`}
              </h2>
              <p className="text-xs text-neutral-text-secondary leading-5">
                Reason: {previousAppointment.reasonForVisit || 'Medical consultation'}.{' '}
                {previousAppointment.status === 'cancelled' || queryIsRebook
                  ? 'Patient details, physician, and clinic are pre-filled.'
                  : 'Prior prescriptions and diagnostic reports remain linked.'}
              </p>
            </div>
          </div>

          <Link
            to={`/appointments/${previousAppointment._id}`}
            className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-neutral-text-primary text-xs font-medium inline-flex items-center self-start sm:self-center shrink-0 whitespace-nowrap transition-colors duration-150"
          >
            View prior visit
          </Link>
        </div>
      )}

      {/* Steps 1-3: Workspace + Sticky Appointment Pass Sidebar */}
      {currentStep < 4 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Workspace Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* ──────────────── STEP 1: Select Doctor, Clinic & Slot ──────────────── */}
            {currentStep === 1 && (
              <>
                {!doctor ? (
                  <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-brand-primary block">
                        Step 1 of 3
                      </span>
                      <h1 className="text-xl sm:text-2xl font-medium text-neutral-text-primary tracking-[-0.01em]">
                        Choose a clinic and specialist
                      </h1>
                      <p className="text-sm text-neutral-text-secondary">
                        Select a verified physician from our partner clinics to view open time slots
                      </p>
                    </div>

                    {/* Filter Bar: Clinic Select + Search */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-neutral-text-secondary block">
                          Partner clinic
                        </label>
                        <AnimatedSelect
                          value={selectedClinicFilter}
                          onChange={setSelectedClinicFilter}
                          options={clinicOptions}
                          placeholder="All partner clinics"
                          ariaLabel="Filter by partner clinic"
                          icon={Building2}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-neutral-text-secondary block">
                          Search physician or specialty
                        </label>
                        <div className="relative">
                          <Search
                            className="w-4 h-4 text-[#748282] absolute left-3 top-1/2 -translate-y-1/2"
                            strokeWidth={1.5}
                          />
                          <input
                            type="text"
                            value={doctorSearch}
                            onChange={(e) => setDoctorSearch(e.target.value)}
                            placeholder="Name, department, or clinic"
                            aria-label="Search physician or specialty"
                            className="w-full h-11 pl-9 pr-8 rounded-lg border border-neutral-border bg-white text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary"
                          />
                          {doctorSearch && (
                            <button
                              type="button"
                              onClick={() => setDoctorSearch('')}
                              aria-label="Clear doctor search"
                              className="p-1 rounded-md text-[#748282] hover:text-neutral-text-primary hover:bg-neutral-bg absolute right-2 top-1/2 -translate-y-1/2 transition-colors duration-150 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Doctor Directory Grid */}
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between text-xs text-neutral-text-secondary">
                        <span className="font-medium text-neutral-text-primary">
                          Available specialists
                        </span>
                        <span className="tabular-nums text-[#748282]">
                          {filteredDoctors.length}{' '}
                          {filteredDoctors.length === 1 ? 'doctor' : 'doctors'}
                        </span>
                      </div>

                      {filteredDoctors.length === 0 ? (
                        <div className="p-8 text-center bg-neutral-bg rounded-xl border border-neutral-border space-y-2">
                          <Stethoscope
                            className="w-6 h-6 text-[#748282] mx-auto"
                            strokeWidth={1.5}
                          />
                          <p className="text-sm font-medium text-neutral-text-primary">
                            No matching doctors
                          </p>
                          <p className="text-xs text-neutral-text-secondary">
                            Try clearing your search or selecting a different clinic.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {filteredDoctors.map((doc) => {
                            const u =
                              typeof doc.userId === 'object' && doc.userId !== null
                                ? doc.userId
                                : {};
                            const docItemName = formatDrName(doc.name || u.name || 'Doctor');
                            const initialChar =
                              docItemName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() ||
                              'D';
                            const s =
                              typeof doc.specializationId === 'object' &&
                              doc.specializationId !== null
                                ? doc.specializationId
                                : {};
                            const specItemName = doc.specializationName || s.name || 'Specialist';
                            const c =
                              typeof doc.clinicId === 'object' && doc.clinicId !== null
                                ? doc.clinicId
                                : {};
                            const clinicItemName =
                              doc.clinicName || c.name || doc.clinicAddress || 'Partner clinic';
                            const fee = Number(doc.consultationFee || 500);

                            return (
                              <button
                                key={doc._id}
                                type="button"
                                onClick={() => handleSelectDoctor(doc)}
                                className="text-left p-4 rounded-xl border border-neutral-border hover:border-brand-primary bg-white flex flex-col justify-between space-y-4 transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] cursor-pointer group"
                              >
                                <div className="space-y-3 w-full">
                                  <div className="flex items-start gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                                      {initialChar}
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-0.5">
                                      <h4 className="font-semibold text-sm text-neutral-text-primary group-hover:text-brand-primary transition-colors duration-150 truncate">
                                        {docItemName}
                                      </h4>
                                      <span className="text-xs font-medium text-brand-primary block truncate">
                                        {specItemName}
                                      </span>
                                      <div className="pt-0.5">
                                        <RatingStars
                                          rating={doc.avgRating}
                                          totalReviews={doc.totalReviews}
                                          size="sm"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-1 text-xs text-neutral-text-secondary">
                                    <p className="flex items-center gap-1.5 truncate">
                                      <Building2
                                        className="w-3.5 h-3.5 text-[#748282] shrink-0"
                                        strokeWidth={1.5}
                                      />
                                      <span className="truncate">{clinicItemName}</span>
                                    </p>
                                    {doc.yearsExperience && (
                                      <p className="text-[#748282] tabular-nums">
                                        {doc.yearsExperience} years experience
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="pt-3 border-t border-neutral-border flex items-center justify-between w-full text-xs">
                                  <span className="font-semibold text-neutral-text-primary tabular-nums">
                                    ₹{fee.toLocaleString('en-IN')}
                                  </span>
                                  <span className="font-medium text-brand-primary inline-flex items-center gap-1">
                                    <span>View slots</span>
                                    <ArrowRight
                                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                                      strokeWidth={1.5}
                                    />
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
                    {/* Selected Doctor Header */}
                    <div className="p-4 sm:p-5 rounded-xl bg-neutral-bg border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-lg shrink-0">
                          {doctorName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() || 'D'}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-semibold text-base text-neutral-text-primary">
                              {doctorName}
                            </h2>
                            <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-md">
                              {spec.name || 'Specialist'}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-text-secondary flex items-center gap-1.5">
                            <Building2
                              className="w-3.5 h-3.5 text-[#748282] shrink-0"
                              strokeWidth={1.5}
                            />
                            <span>{clinic.name || doctor?.clinicAddress || 'Partner clinic'}</span>
                            {clinic.city && <span>· {clinic.city}</span>}
                          </p>
                          <p className="text-xs text-[#748282] tabular-nums">
                            {slotDuration} min session · ₹{consultationFee.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {queryRescheduleId ? (
                        <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 self-start sm:self-center shrink-0">
                          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Locked for reschedule</span>
                        </span>
                      ) : !queryPreviousAppointmentId ? (
                        <button
                          type="button"
                          onClick={() => {
                            setDoctor(null);
                            setSelectedDoctorId('');
                            setSelectedSlotId('');
                            setSelectedSlot(null);
                            setSearchParams(new URLSearchParams());
                          }}
                          className="h-9 px-3.5 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary self-start sm:self-center transition-colors duration-150 cursor-pointer shrink-0"
                        >
                          Change doctor
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 self-start sm:self-center shrink-0">
                          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Follow-up physician</span>
                        </span>
                      )}
                    </div>

                    {/* Uniform 10-Day Date Selector */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-neutral-text-secondary flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                          <span>Choose consultation date</span>
                        </label>
                        <span className="text-xs text-[#748282] tabular-nums">
                          {format(new Date(selectedDate), 'MMMM yyyy')}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {availableDates.map((d, idx) => {
                          const dateStr = format(d, 'yyyy-MM-dd');
                          const isSelected = dateStr === selectedDate;
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              onClick={() => setSelectedDate(dateStr)}
                              className={`py-2.5 px-3 rounded-xl border text-center transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                                isSelected
                                  ? 'bg-brand-primary text-white border-brand-primary'
                                  : 'bg-neutral-bg text-neutral-text-primary border-neutral-border hover:border-brand-primary'
                              }`}
                            >
                              <span
                                className={`text-xs block ${
                                  isSelected ? 'text-teal-100' : 'text-[#748282]'
                                }`}
                              >
                                {idx === 0 ? 'Today' : format(d, 'EEE')}
                              </span>
                              <span className="text-sm font-semibold block tabular-nums mt-0.5">
                                {format(d, 'dd MMM')}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Available Slots Grid */}
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                          <span className="text-xs font-medium text-neutral-text-secondary">
                            Available time slots
                          </span>
                          {!loadingSlots && (
                            <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-md tabular-nums">
                              {openSlotsCount} open
                            </span>
                          )}
                        </div>

                        {!loadingSlots && slots.length > 0 && (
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
                                      : 'bg-white text-neutral-text-secondary border-neutral-border hover:border-brand-primary/60'
                                  }`}
                                >
                                  {period.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {loadingSlots ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-2">
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div
                              key={n}
                              className="h-11 rounded-lg bg-neutral-bg border border-neutral-border"
                            />
                          ))}
                        </div>
                      ) : slots.length === 0 ? (
                        <div className="p-6 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-3">
                          <Clock className="w-6 h-6 text-[#748282] mx-auto" strokeWidth={1.5} />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-neutral-text-primary">
                              No open slots on this date
                            </p>
                            <p className="text-xs text-neutral-text-secondary max-w-sm mx-auto">
                              Select another day above or join the waitlist to get notified when a
                              slot opens.
                            </p>
                          </div>
                          <Link
                            to={`/waitlist?doctorId=${selectedDoctorId}`}
                            className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150"
                          >
                            Join waitlist for {doctorName}
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {openSlotsCount === 0 && (
                            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
                              <span>
                                All consultation slots on {format(new Date(selectedDate), 'dd MMM')}{' '}
                                are booked.
                              </span>
                              <Link
                                to={`/waitlist?doctorId=${selectedDoctorId}`}
                                className="h-8 px-3 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 font-medium inline-flex items-center self-start sm:self-auto shrink-0 transition-colors duration-150"
                              >
                                Join waitlist
                              </Link>
                            </div>
                          )}

                          {filteredSlots.length === 0 ? (
                            <p className="text-xs text-neutral-text-secondary py-6 text-center bg-neutral-bg rounded-xl border border-neutral-border">
                              No slots in this time range. Try selecting &ldquo;All&rdquo; above.
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                              {filteredSlots.map((slot) => {
                                const isSelected = selectedSlotId === slot._id;
                                const isBooked = !!slot.isBooked;

                                if (isBooked) {
                                  return (
                                    <div
                                      key={slot._id}
                                      className="h-11 px-3 rounded-lg border border-neutral-border bg-neutral-bg text-[#9AA6A6] text-xs flex items-center justify-between gap-2 line-through cursor-not-allowed select-none"
                                      title="This slot is already reserved"
                                    >
                                      <span className="tabular-nums truncate">
                                        {format(new Date(slot.slotStart), 'hh:mm a')}
                                      </span>
                                      <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-white border border-neutral-border text-[#748282] no-underline shrink-0">
                                        Booked
                                      </span>
                                    </div>
                                  );
                                }

                                return (
                                  <button
                                    key={slot._id}
                                    type="button"
                                    onClick={() => handleSelectSlot(slot)}
                                    className={`h-11 px-3 rounded-lg border text-xs font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer ${
                                      isSelected
                                        ? 'bg-brand-primary text-white border-brand-primary'
                                        : 'bg-white text-neutral-text-primary border-neutral-border hover:border-brand-primary hover:bg-brand-primary-light/50'
                                    }`}
                                  >
                                    {isSelected ? (
                                      <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                                    ) : (
                                      <Clock
                                        className="w-3.5 h-3.5 shrink-0 text-brand-primary"
                                        strokeWidth={1.5}
                                      />
                                    )}
                                    <span className="truncate">
                                      {format(new Date(slot.slotStart), 'hh:mm a')}
                                      {slot.slotEnd
                                        ? ` – ${format(new Date(slot.slotEnd), 'hh:mm a')}`
                                        : ''}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Continue Action */}
                    <div className="pt-4 flex items-center justify-end border-t border-neutral-border">
                      <button
                        type="button"
                        disabled={!selectedSlotId || selectedSlot?.isBooked}
                        onClick={() => {
                          if (!selectedSlot && selectedSlotId) {
                            const found = slots.find((s) => s._id === selectedSlotId);
                            if (found && !found.isBooked) setSelectedSlot(found);
                          }
                          if (selectedSlot?.isBooked) {
                            setError('This slot is already booked. Please choose an open slot.');
                            return;
                          }
                          setCurrentStep(isReschedule ? 3 : 2);
                        }}
                        className="group h-10 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
                      >
                        <span>
                          {isReschedule ? 'Continue to review' : 'Continue to patient details'}
                        </span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          strokeWidth={1.5}
                        />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ──────────────── STEP 2: Patient Selection & Visit Reason (New Booking Only) ──────────────── */}
            {currentStep === 2 && !isReschedule && (
              <div className="hero-enter bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-brand-primary block">Step 2 of 3</span>
                  <h1 className="text-xl sm:text-2xl font-medium text-neutral-text-primary tracking-[-0.01em]">
                    Patient details
                  </h1>
                  <p className="text-sm text-neutral-text-secondary">
                    Confirm who is attending and add any symptoms or notes for the doctor
                  </p>
                </div>

                {/* Book For Selection (Self vs Dependent) */}
                <div className="space-y-3">
                  {queryRescheduleId && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                      <AlertCircle
                        className="w-4 h-4 shrink-0 text-amber-700 mt-0.5"
                        strokeWidth={1.5}
                      />
                      <span>
                        Attendee is locked to{' '}
                        <strong>
                          {bookedForType === 'self'
                            ? 'Myself'
                            : selectedDependent?.name || 'Family dependent'}
                        </strong>{' '}
                        for rescheduling. Cancel and rebook to change attendee.
                      </span>
                    </div>
                  )}

                  <label className="text-xs font-medium text-neutral-text-secondary flex items-center justify-between">
                    <span>Who is this appointment for</span>
                    {queryRescheduleId && <span className="text-amber-700">(Locked)</span>}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={!!queryRescheduleId}
                      onClick={() => setBookedForType('self')}
                      className={`p-4 rounded-xl border text-left transition-[border-color,background-color] duration-150 flex items-center gap-3 cursor-pointer ${
                        bookedForType === 'self'
                          ? 'border-brand-primary bg-brand-primary-light/50 text-neutral-text-primary'
                          : 'border-neutral-border bg-white text-neutral-text-primary hover:border-brand-primary/60'
                      } ${queryRescheduleId ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-white border border-neutral-border flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold block">Myself</span>
                        <span className="text-xs text-neutral-text-secondary block truncate">
                          {user?.name} ({user?.email})
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={!!queryRescheduleId}
                      onClick={() => setBookedForType('dependent')}
                      className={`p-4 rounded-xl border text-left transition-[border-color,background-color] duration-150 flex items-center gap-3 cursor-pointer ${
                        bookedForType === 'dependent'
                          ? 'border-brand-primary bg-brand-primary-light/50 text-neutral-text-primary'
                          : 'border-neutral-border bg-white text-neutral-text-primary hover:border-brand-primary/60'
                      } ${queryRescheduleId ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-white border border-neutral-border flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold block">Family dependent</span>
                        <span className="text-xs text-neutral-text-secondary block">
                          Child, spouse, or parent
                        </span>
                      </div>
                    </button>
                  </div>

                  {bookedForType === 'dependent' && (
                    <div className="pt-2 space-y-1.5">
                      <label className="text-xs font-medium text-neutral-text-primary flex items-center justify-between">
                        <span>Family member profile</span>
                        {queryRescheduleId && <span className="text-amber-700">(Locked)</span>}
                      </label>
                      {dependents.length === 0 ? (
                        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2.5">
                          <p>No family dependents are registered on your profile yet.</p>
                          <Link
                            to="/dependents"
                            className="h-8 px-3 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 font-medium inline-flex items-center transition-colors duration-150"
                          >
                            Add a dependent profile
                          </Link>
                        </div>
                      ) : (
                        <AnimatedSelect
                          value={selectedDependentId}
                          onChange={setSelectedDependentId}
                          options={dependentOptions}
                          placeholder="Select family member"
                          ariaLabel="Select family member profile"
                          disabled={!!queryRescheduleId}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Reason for Visit */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary flex items-center justify-between">
                    <span>Reason for consultation (symptoms or purpose)</span>
                    {queryRescheduleId && (
                      <span className="text-[#748282]">Locked from original visit</span>
                    )}
                  </label>
                  <textarea
                    rows={3}
                    disabled={!!queryRescheduleId}
                    value={reasonForVisit}
                    onChange={(e) => setReasonForVisit(e.target.value)}
                    placeholder="Routine checkup, recurring symptoms, or lab report review"
                    className={`w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary ${
                      queryRescheduleId
                        ? 'cursor-not-allowed bg-neutral-bg text-neutral-text-secondary'
                        : 'bg-white'
                    }`}
                  />
                </div>

                {/* Navigation Actions */}
                <div className="pt-4 flex items-center justify-between border-t border-neutral-border">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="h-10 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                    <span>Back to slots</span>
                  </button>
                  <button
                    type="button"
                    disabled={bookedForType === 'dependent' && !selectedDependentId}
                    onClick={() => setCurrentStep(3)}
                    className="group h-10 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
                  >
                    <span>Review booking</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* ──────────────── STEP 3: Review & Atomic Confirmation ──────────────── */}
            {currentStep === 3 && (
              <div className="hero-enter bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
                <div className="space-y-1 border-b border-neutral-border pb-4">
                  <span className="text-xs font-medium text-brand-primary block">
                    {isReschedule ? 'Step 2 of 2' : 'Step 3 of 3'}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-medium text-neutral-text-primary tracking-[-0.01em]">
                    {queryRescheduleId
                      ? 'Review and confirm reschedule'
                      : 'Review and confirm appointment'}
                  </h1>
                  <p className="text-sm text-neutral-text-secondary">
                    {queryRescheduleId
                      ? 'Verify your new date and time before updating this visit'
                      : 'Verify your appointment details before final confirmation'}
                  </p>
                </div>

                <div className="space-y-4 text-sm">
                  {/* Consultation Summary Slip */}
                  <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border space-y-3">
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Physician</span>
                      <span className="font-semibold text-neutral-text-primary text-right">
                        {doctorName}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Specialization</span>
                      <span className="font-medium text-brand-primary text-right">
                        {spec.name || 'Specialist'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Clinic</span>
                      <span className="font-medium text-neutral-text-primary text-right">
                        {clinic.name || doctor?.clinicAddress}
                      </span>
                    </div>
                    {clinicFullAddress && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-xs text-neutral-text-secondary shrink-0">
                          Address
                        </span>
                        <span className="text-xs text-neutral-text-primary text-right leading-5">
                          {clinicFullAddress}
                        </span>
                      </div>
                    )}

                    <div className="pt-3 border-t border-neutral-border flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Date</span>
                      <span className="font-semibold text-neutral-text-primary tabular-nums text-right">
                        {selectedSlot?.slotStart
                          ? format(new Date(selectedSlot.slotStart), 'EEE, dd MMM yyyy')
                          : format(new Date(selectedDate), 'EEE, dd MMM yyyy')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Time</span>
                      <span className="font-semibold text-brand-primary tabular-nums text-right">
                        {selectedSlot?.slotStart
                          ? selectedSlot?.slotEnd
                            ? `${format(new Date(selectedSlot.slotStart), 'hh:mm a')} – ${format(
                                new Date(selectedSlot.slotEnd),
                                'hh:mm a'
                              )}`
                            : format(new Date(selectedSlot.slotStart), 'hh:mm a')
                          : 'Selected slot'}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-neutral-border flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Patient</span>
                      <span className="font-medium text-neutral-text-primary text-right">
                        {bookedForType === 'self'
                          ? `${user?.name} (Self)`
                          : selectedDependent?.name || 'Dependent'}
                      </span>
                    </div>
                    {reasonForVisit && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-xs text-neutral-text-secondary shrink-0">
                          Reason
                        </span>
                        <span className="text-xs text-neutral-text-primary text-right max-w-xs leading-5">
                          {reasonForVisit}
                        </span>
                      </div>
                    )}

                    {queryRescheduleId && (
                      <div className="flex justify-between items-center p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                        <span className="font-medium flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Reschedule mode</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          Updating #{queryRescheduleId.slice(-8)}
                        </span>
                      </div>
                    )}
                    {queryPreviousAppointmentId && (
                      <div className="flex justify-between items-center p-2.5 rounded-lg bg-brand-primary-light/70 border border-brand-primary/20 text-brand-primary text-xs">
                        <span className="font-medium flex items-center gap-1.5">
                          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Linked visit</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          Visit #{queryPreviousAppointmentId.slice(-8)}
                        </span>
                      </div>
                    )}

                    <div className="pt-3 border-t border-neutral-border flex justify-between items-center gap-4">
                      <span className="text-xs text-neutral-text-secondary">Payable at clinic</span>
                      <span className="font-semibold text-base text-neutral-text-primary tabular-nums">
                        ₹{consultationFee.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Atomic Locking Notice */}
                  <div className="p-3.5 rounded-xl border border-brand-primary/20 bg-brand-primary-light/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck
                        className="w-4 h-4 text-brand-primary shrink-0"
                        strokeWidth={1.5}
                      />
                      <div>
                        <span className="font-medium text-xs text-neutral-text-primary block">
                          Protected slot reservation
                        </span>
                        <span className="text-xs text-neutral-text-secondary">
                          Atomic concurrency locking prevents double-booking
                        </span>
                      </div>
                    </div>
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0"
                      strokeWidth={1.5}
                    />
                  </div>

                  <p className="text-xs text-neutral-text-secondary leading-5">
                    By confirming this appointment, you agree to Docyra&apos;s cancellation policy.
                    An instant appointment confirmation will be generated.
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-neutral-border">
                  <button
                    type="button"
                    disabled={bookingInProgress}
                    onClick={() => setCurrentStep(isReschedule ? 1 : 2)}
                    className="h-10 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                    <span>{isReschedule ? 'Change date or slot' : 'Modify details'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={bookingInProgress}
                    onClick={handleBookingSubmit}
                    className="h-10 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
                  >
                    {bookingInProgress ? (
                      <>
                        <div className="w-4 h-4 border-2 border-neutral-text-primary border-t-transparent rounded-full animate-spin" />
                        <span>{queryRescheduleId ? 'Rescheduling...' : 'Confirming slot...'}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                        <span>{queryRescheduleId ? 'Confirm reschedule' : 'Confirm booking'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Sticky Appointment Pass */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="hero-enter hero-enter-delay-2 bg-white rounded-2xl border border-neutral-border p-6 shadow-[0_8px_24px_rgba(26,46,46,0.05)] space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-border pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-text-primary">
                    {queryRescheduleId ? 'Reschedule summary' : 'Appointment pass'}
                  </h2>
                  <p className="text-xs text-[#748282] mt-0.5">Live reservation preview</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                  Step {isReschedule ? (currentStep === 3 ? 2 : 1) : currentStep}/
                  {isReschedule ? 2 : 3}
                </span>
              </div>

              {/* Selected Physician */}
              {doctor ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-sm shrink-0">
                      {doctorName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() || 'D'}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-neutral-text-primary truncate">
                        {doctorName}
                      </p>
                      <p className="text-xs font-medium text-brand-primary truncate">
                        {spec.name || 'Specialist'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-neutral-text-secondary border-t border-neutral-border pt-4">
                    <div className="flex items-start gap-2">
                      <Building2
                        className="w-4 h-4 text-brand-primary shrink-0 mt-0.5"
                        strokeWidth={1.5}
                      />
                      <span className="text-neutral-text-primary font-medium">
                        {clinic.name || doctor?.clinicAddress || 'Partner clinic'}
                      </span>
                    </div>
                    {clinicFullAddress && (
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="w-4 h-4 text-[#748282] shrink-0 mt-0.5"
                          strokeWidth={1.5}
                        />
                        <span className="leading-5">{clinicFullAddress}</span>
                      </div>
                    )}
                  </div>

                  {/* Date & Slot Preview */}
                  <div className="p-3.5 rounded-xl bg-neutral-bg border border-neutral-border space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#748282]">Date</span>
                      <span className="font-semibold text-neutral-text-primary tabular-nums">
                        {selectedSlot?.slotStart
                          ? format(new Date(selectedSlot.slotStart), 'EEE, dd MMM yyyy')
                          : format(new Date(selectedDate), 'EEE, dd MMM yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#748282]">Time</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          selectedSlot ? 'text-brand-primary' : 'text-[#748282]'
                        }`}
                      >
                        {selectedSlot?.slotStart
                          ? format(new Date(selectedSlot.slotStart), 'hh:mm a')
                          : 'Not selected yet'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#748282]">Attendee</span>
                      <span className="font-medium text-neutral-text-primary truncate max-w-[150px]">
                        {bookedForType === 'self'
                          ? user?.name || 'Myself'
                          : selectedDependent?.name || 'Family dependent'}
                      </span>
                    </div>
                  </div>

                  {/* Fee Row */}
                  <div className="pt-3 border-t border-dashed border-neutral-border flex items-baseline justify-between">
                    <span className="text-xs text-neutral-text-secondary">Payable at clinic</span>
                    <span className="text-xl font-semibold text-neutral-text-primary tabular-nums">
                      ₹{consultationFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-2">
                  <Stethoscope className="w-5 h-5 text-brand-primary mx-auto" strokeWidth={1.5} />
                  <p className="text-xs font-medium text-neutral-text-primary">
                    No specialist selected
                  </p>
                  <p className="text-xs text-[#748282] leading-5">
                    Pick a doctor from the directory to view available dates, time slots, and fee.
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-neutral-border flex items-center gap-2 text-xs text-[#748282]">
                <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <span>Atomic lock · Zero double-booking</span>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {/* ──────────────── STEP 4: Confirmed Appointment Pass ──────────────── */}
      {currentStep === 4 && confirmedAppointment && (
        <div className="hero-enter max-w-xl mx-auto bg-white rounded-2xl border border-neutral-border overflow-hidden shadow-[0_12px_36px_rgba(26,46,46,0.08)]">
          {/* Pass Header */}
          <div className="p-8 text-center space-y-3 border-b border-dashed border-neutral-border bg-neutral-bg/50">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
            </div>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                {queryRescheduleId || confirmedAppointment.rescheduledAt
                  ? 'Rescheduled'
                  : 'Confirmed'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
                {queryRescheduleId || confirmedAppointment.rescheduledAt
                  ? 'Appointment rescheduled'
                  : 'Appointment confirmed'}
              </h1>
              <p className="text-sm text-neutral-text-secondary max-w-md mx-auto leading-6">
                {queryRescheduleId || confirmedAppointment.rescheduledAt
                  ? `Your consultation with ${doctorName} has been updated in place without creating a duplicate booking.`
                  : `Your consultation with ${doctorName} is reserved and reminders are scheduled.`}
              </p>
            </div>
          </div>

          {/* Pass Body */}
          <div className="p-8 space-y-6">
            <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border text-xs space-y-3">
              <div className="flex justify-between gap-4">
                <span className="text-neutral-text-secondary">Doctor</span>
                <span className="font-semibold text-neutral-text-primary text-right">
                  {doctorName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-text-secondary">Clinic</span>
                <span className="font-medium text-neutral-text-primary text-right">
                  {clinic.name || doctor?.clinicAddress || 'Partner clinic'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-text-secondary">Date</span>
                <span className="font-semibold text-neutral-text-primary tabular-nums text-right">
                  {format(new Date(confirmedAppointment.slotStart), 'EEE, dd MMM yyyy')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-text-secondary">Time</span>
                <span className="font-semibold text-brand-primary tabular-nums text-right">
                  {format(new Date(confirmedAppointment.slotStart), 'hh:mm a')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-text-secondary">Payable at clinic</span>
                <span className="font-semibold text-neutral-text-primary tabular-nums text-right">
                  ₹{consultationFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-neutral-border">
                <span className="text-neutral-text-secondary">Booking reference</span>
                <span className="font-mono text-neutral-text-primary tabular-nums text-right">
                  #{confirmedAppointment._id?.slice(-8)}
                </span>
              </div>
              {(confirmedAppointment.rescheduledAt || queryRescheduleId) && (
                <div className="flex justify-between items-center text-amber-800 pt-2 border-t border-neutral-border">
                  <span>Status</span>
                  <span className="font-medium">Updated in place</span>
                </div>
              )}
              {(confirmedAppointment.isFollowUp || queryPreviousAppointmentId) && (
                <div className="flex justify-between items-center text-brand-primary pt-2 border-t border-neutral-border">
                  <span>Continuity</span>
                  <span className="font-medium">Follow-up care linked</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={`/appointments/${confirmedAppointment._id}`}
                className="group h-10 px-5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium w-full sm:w-auto inline-flex items-center justify-center gap-1.5 transition-colors duration-150"
              >
                <span>View appointment</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
              <Link
                to="/dashboard"
                className="h-10 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-xs font-medium text-neutral-text-secondary w-full sm:w-auto inline-flex items-center justify-center transition-colors duration-150"
              >
                <span>All appointments</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookingFlowPage;
