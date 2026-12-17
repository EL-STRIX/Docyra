import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { AlertCircle, Calendar, RotateCcw, Check } from 'lucide-react';
import doctorsApi from '../../services/doctors.api.js';
import clinicsApi from '../../services/clinics.api.js';
import dependentsApi from '../../services/dependents.api.js';
import appointmentsApi from '../../services/appointments.api.js';
import useAuth from '../../context/useAuth.js';
import useSocket from '../../context/useSocket.js';
import { formatAddress } from '../../utils/formatAddress.js';
import { formatDoctorName, getApiErrorMessage } from '../../utils/formatters.js';
import BookingDoctorDirectory from '../../components/patient/booking/BookingDoctorDirectory.jsx';
import BookingSlotSelector from '../../components/patient/booking/BookingSlotSelector.jsx';
import BookingPatientDetailsStep from '../../components/patient/booking/BookingPatientDetailsStep.jsx';
import BookingReviewStep from '../../components/patient/booking/BookingReviewStep.jsx';
import BookingPassSidebar from '../../components/patient/booking/BookingPassSidebar.jsx';
import BookingConfirmedPass from '../../components/patient/booking/BookingConfirmedPass.jsx';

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

  // Follow-up & reschedule context state
  const [previousAppointment, setPreviousAppointment] = useState(null);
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

  const availableDates = Array.from({ length: 10 }, (_, i) => addDays(new Date(), i));

  // 1. Initial Load: Load all doctors, clinics, and dependents
  useEffect(() => {
    let ignore = false;
    async function loadInitialData() {
      setLoadingInitial(true);
      setError(null);
      const [docsRes, clinicsRes, depsRes] = await Promise.allSettled([
        doctorsApi.getDoctors({ limit: 500, all: true }),
        clinicsApi.getClinics(),
        dependentsApi.getDependents(),
      ]);

      if (ignore) return;

      if (docsRes.status === 'fulfilled' && docsRes.value.success) {
        setAllDoctors(docsRes.value.data.doctors || []);
      } else if (docsRes.status === 'rejected') {
        setError(getApiErrorMessage(docsRes.reason, 'Failed to load clinic and doctor directory.'));
      }

      if (clinicsRes.status === 'fulfilled' && clinicsRes.value.success) {
        setAllClinics(clinicsRes.value.data.clinics || []);
      } else if (clinicsRes.status === 'rejected' && docsRes.status === 'fulfilled') {
        setError(getApiErrorMessage(clinicsRes.reason, 'Failed to load partner clinics.'));
      }

      if (depsRes.status === 'fulfilled' && depsRes.value.success) {
        setDependents(depsRes.value.data.dependents || []);
      }

      setLoadingInitial(false);
    }
    loadInitialData();
    return () => {
      ignore = true;
    };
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
          if (prevDocId) setSelectedDoctorId(prevDocId);

          if (prev.clinicId) {
            const prevClinicId =
              typeof prev.clinicId === 'object' ? prev.clinicId?._id : prev.clinicId;
            if (prevClinicId) setSelectedClinicFilter(prevClinicId);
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
          if (docId) setSelectedDoctorId(docId);

          if (appt.clinicId) {
            const cId = typeof appt.clinicId === 'object' ? appt.clinicId?._id : appt.clinicId;
            if (cId) setSelectedClinicFilter(cId);
          }

          if (appt.bookedForType === 'dependent' && appt.bookedForId) {
            setBookedForType('dependent');
            const depId =
              typeof appt.bookedForId === 'object' ? appt.bookedForId?._id : appt.bookedForId;
            setSelectedDependentId(depId || '');
          } else {
            setBookedForType('self');
          }

          if (appt.reasonForVisit) setReasonForVisit(appt.reasonForVisit);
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
    } catch (err) {
      setSlots([]);
      setError(getApiErrorMessage(err, 'Unable to load available time slots for this date.'));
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

  const handleClearDoctor = () => {
    setDoctor(null);
    setSelectedDoctorId('');
    setSelectedSlotId('');
    setSelectedSlot(null);
    setSearchParams(new URLSearchParams());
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

  const doctorName = formatDoctorName(doctor, 'Selected Doctor');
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
      const formattedDate = selectedSlot?.slotStart
        ? format(new Date(selectedSlot.slotStart), 'EEE, dd MMM yyyy')
        : 'scheduled date';
      const formattedTime = selectedSlot?.slotStart
        ? format(new Date(selectedSlot.slotStart), 'hh:mm a')
        : '';

      if (queryRescheduleId) {
        const res = await appointmentsApi.rescheduleAppointment(queryRescheduleId, {
          slotId: selectedSlotId,
        });

        if (res.success) {
          setConfirmedAppointment(res.data.appointment);
          setCurrentStep(4);
          if (addNotification) {
            const apptDoc = res.data.appointment;
            addNotification({
              type: 'appointment:rescheduled',
              category: 'appointment',
              title: 'Appointment Rescheduled',
              message: `Your appointment with ${doctorName} has been rescheduled to ${formattedDate}${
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
          addNotification({
            type: 'appointment:created',
            category: 'appointment',
            title: 'Appointment Booked',
            message: `Your appointment with ${doctorName} on ${formattedDate}${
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
          getApiErrorMessage(
            err,
            queryRescheduleId
              ? 'Failed to reschedule appointment. Please try again.'
              : 'Appointment reservation failed. Please try again.'
          )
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

  const handleContinueFromSlot = () => {
    let slotObj = selectedSlot;
    if (!slotObj && selectedSlotId) {
      const found = slots.find((s) => s._id === selectedSlotId);
      if (found && !found.isBooked) {
        setSelectedSlot(found);
        slotObj = found;
      }
    }
    if (slotObj?.isBooked) {
      setError('This slot is already booked. Please choose an open slot.');
      return;
    }
    setCurrentStep(isReschedule ? 3 : 2);
  };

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
          <div className="lg:col-span-8 space-y-6">
            {currentStep === 1 &&
              (!doctor ? (
                <BookingDoctorDirectory
                  selectedClinicFilter={selectedClinicFilter}
                  onClinicFilterChange={setSelectedClinicFilter}
                  clinicOptions={clinicOptions}
                  doctorSearch={doctorSearch}
                  onDoctorSearchChange={setDoctorSearch}
                  filteredDoctors={filteredDoctors}
                  onSelectDoctor={handleSelectDoctor}
                />
              ) : (
                <BookingSlotSelector
                  doctor={doctor}
                  doctorName={doctorName}
                  spec={spec}
                  clinic={clinic}
                  slotDuration={slotDuration}
                  consultationFee={consultationFee}
                  queryRescheduleId={queryRescheduleId}
                  queryPreviousAppointmentId={queryPreviousAppointmentId}
                  isReschedule={isReschedule}
                  onClearDoctor={handleClearDoctor}
                  availableDates={availableDates}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  loadingSlots={loadingSlots}
                  slots={slots}
                  filteredSlots={filteredSlots}
                  openSlotsCount={openSlotsCount}
                  timePeriod={timePeriod}
                  onTimePeriodChange={setTimePeriod}
                  selectedDoctorId={selectedDoctorId}
                  selectedSlotId={selectedSlotId}
                  selectedSlot={selectedSlot}
                  onSelectSlot={handleSelectSlot}
                  onContinue={handleContinueFromSlot}
                />
              ))}

            {currentStep === 2 && !isReschedule && (
              <BookingPatientDetailsStep
                user={user}
                queryRescheduleId={queryRescheduleId}
                bookedForType={bookedForType}
                onBookedForTypeChange={setBookedForType}
                selectedDependent={selectedDependent}
                selectedDependentId={selectedDependentId}
                onSelectedDependentIdChange={setSelectedDependentId}
                dependents={dependents}
                dependentOptions={dependentOptions}
                reasonForVisit={reasonForVisit}
                onReasonChange={setReasonForVisit}
                onBack={() => setCurrentStep(1)}
                onContinue={() => setCurrentStep(3)}
              />
            )}

            {currentStep === 3 && (
              <BookingReviewStep
                isReschedule={isReschedule}
                queryRescheduleId={queryRescheduleId}
                queryPreviousAppointmentId={queryPreviousAppointmentId}
                doctorName={doctorName}
                spec={spec}
                clinic={clinic}
                doctor={doctor}
                clinicFullAddress={clinicFullAddress}
                selectedSlot={selectedSlot}
                selectedDate={selectedDate}
                bookedForType={bookedForType}
                user={user}
                selectedDependent={selectedDependent}
                reasonForVisit={reasonForVisit}
                consultationFee={consultationFee}
                bookingInProgress={bookingInProgress}
                onBack={() => setCurrentStep(isReschedule ? 1 : 2)}
                onConfirm={handleBookingSubmit}
              />
            )}
          </div>

          <BookingPassSidebar
            queryRescheduleId={queryRescheduleId}
            isReschedule={isReschedule}
            currentStep={currentStep}
            doctor={doctor}
            doctorName={doctorName}
            spec={spec}
            clinic={clinic}
            clinicFullAddress={clinicFullAddress}
            selectedSlot={selectedSlot}
            selectedDate={selectedDate}
            bookedForType={bookedForType}
            user={user}
            selectedDependent={selectedDependent}
            consultationFee={consultationFee}
          />
        </div>
      ) : null}

      {currentStep === 4 && confirmedAppointment && (
        <BookingConfirmedPass
          confirmedAppointment={confirmedAppointment}
          queryRescheduleId={queryRescheduleId}
          queryPreviousAppointmentId={queryPreviousAppointmentId}
          doctorName={doctorName}
          clinic={clinic}
          doctor={doctor}
          consultationFee={consultationFee}
        />
      )}
    </div>
  );
}

export default BookingFlowPage;
