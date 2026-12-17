import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { format, differenceInCalendarDays } from 'date-fns';
import {
  Calendar,
  Clock,
  Building2,
  XCircle,
  Plus,
  ArrowRight,
  Star,
  AlertTriangle,
  RotateCcw,
  Search,
  X,
  FileText,
} from 'lucide-react';
import appointmentsApi from '../../services/appointments.api.js';
import useAuth from '../../context/useAuth.js';
import useSocketEvent from '../../context/useSocketEvent.js';
import useSocket from '../../context/useSocket.js';
import FetchErrorState from '../../components/common/FetchErrorState.jsx';
import { formatDoctorName, getApiErrorMessage } from '../../utils/formatters.js';

const getRelativeDayLabel = (slotDate) => {
  const days = differenceInCalendarDays(new Date(slotDate), new Date());
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
};

export function DashboardPage() {
  const { user } = useAuth();
  const { addNotification } = useSocket() || {};
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [filterTab, setFilterTab] = useState('upcoming'); // 'upcoming', 'past', 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');

  // Cancellation modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedCancelAppointment, setSelectedCancelAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await appointmentsApi.getMyAppointments();
      if (res.success) {
        setAppointments(res.data.appointments || []);
      }
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Unable to load your appointments right now.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Real-time listener: re-fetch appointments whenever status changes or new appointment is made
  useSocketEvent('appointment:created', () => fetchAppointments());
  useSocketEvent('appointment:statusChanged', () => fetchAppointments());
  useSocketEvent('appointment:cancelled', () => fetchAppointments());

  const handleCancelAppointment = async () => {
    if (!selectedCancelAppointment) return;
    setCancelError(null);
    setCancelling(true);
    try {
      const res = await appointmentsApi.cancelAppointment(selectedCancelAppointment._id, {
        reason: cancelReason,
        confirmLate: true,
      });
      if (res.success) {
        setCancelModalOpen(false);
        const aptDoc = selectedCancelAppointment;
        const docName = formatDoctorName(aptDoc.doctorId, 'your doctor');
        const dateStr = aptDoc.slotStart
          ? format(new Date(aptDoc.slotStart), 'dd MMM yyyy')
          : 'the scheduled date';
        setSelectedCancelAppointment(null);
        setCancelReason('');
        fetchAppointments();
        if (addNotification) {
          addNotification({
            type: 'appointment:cancelled',
            category: 'appointment',
            title: 'Appointment Cancelled',
            message: `Your appointment with ${docName} on ${dateStr} has been cancelled.`,
            link: '/dashboard',
            actionLabel: 'View Appointments',
            data: { appointmentId: aptDoc._id, ...aptDoc },
          });
        }
      }
    } catch (err) {
      setCancelError(getApiErrorMessage(err, 'Failed to cancel appointment'));
    } finally {
      setCancelling(false);
    }
  };

  const now = new Date();

  const upcomingList = appointments
    .filter((a) => ['pending', 'confirmed'].includes(a.status) && new Date(a.slotStart) >= now)
    .sort((a, b) => new Date(a.slotStart) - new Date(b.slotStart));

  // Past Visits must ONLY show completed appointments (newest first)
  const pastList = appointments
    .filter((a) => a.status === 'completed')
    .sort((a, b) => new Date(b.slotStart) - new Date(a.slotStart));

  // Cancelled list shows explicitly cancelled and unattended elapsed appointments
  const cancelledList = appointments
    .filter(
      (a) =>
        a.status === 'cancelled' ||
        (['pending', 'confirmed'].includes(a.status) && new Date(a.slotStart) < now)
    )
    .sort((a, b) => new Date(b.slotStart) - new Date(a.slotStart));

  const tabList =
    filterTab === 'upcoming'
      ? upcomingList
      : filterTab === 'past'
      ? pastList
      : cancelledList;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const displayedList = normalizedQuery
    ? tabList.filter((apt) => {
        const docProfile = apt.doctorId || {};
        const docUser =
          typeof docProfile.userId === 'object' && docProfile.userId !== null
            ? docProfile.userId
            : {};
        const docName = (docProfile.name || docUser.name || '').toLowerCase();
        const specName = (
          docProfile.specializationName ||
          docProfile.specializationId?.name ||
          ''
        ).toLowerCase();
        const clinicName = (apt.clinicId?.name || docProfile.clinicAddress || '').toLowerCase();
        const refId = (apt._id || '').toLowerCase();
        return (
          docName.includes(normalizedQuery) ||
          specName.includes(normalizedQuery) ||
          clinicName.includes(normalizedQuery) ||
          refId.includes(normalizedQuery)
        );
      })
    : tabList;

  const getStatusBadge = (apt) => {
    const status = typeof apt === 'string' ? apt : apt?.status;
    const isMissed =
      typeof apt === 'object' &&
      (apt?.cancelledBy === 'system' ||
        apt?.cancellationReason?.toLowerCase()?.includes('missed') ||
        (['pending', 'confirmed'].includes(status) && new Date(apt?.slotStart) < now));

    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>Confirmed</span>
          </span>
        );
      case 'pending':
        if (isMissed) {
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
              <span>Missed</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Pending confirmation</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-bg text-neutral-text-secondary border border-neutral-border">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-text-secondary" />
            <span>Completed</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
            <span>{isMissed ? 'Missed' : 'Cancelled'}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-bg text-neutral-text-secondary border border-neutral-border">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Panel */}
      <div className="hero-enter bg-white rounded-2xl p-6 sm:p-8 border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Appointments
          </h1>
          <p className="text-sm text-neutral-text-secondary">
            {user?.name ? `${user.name} · ` : ''}
            Manage scheduled consultations, follow-ups, and clinical visit records
          </p>
        </div>

        <Link
          to="/doctors"
          className="h-10 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.98] shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Book appointment</span>
        </Link>
      </div>

      {/* Interactive Metric Summary Strip */}
      <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-neutral-border overflow-hidden">
        <button
          type="button"
          onClick={() => setFilterTab('upcoming')}
          className={`p-5 sm:p-6 text-left space-y-1.5 transition-colors duration-150 cursor-pointer ${
            filterTab === 'upcoming' ? 'bg-brand-primary-light/35' : 'hover:bg-neutral-bg/70'
          }`}
        >
          <div className="flex items-center gap-2 text-xs text-neutral-text-secondary">
            <span className="w-2 h-2 rounded-full bg-brand-primary" />
            <span>Upcoming visits</span>
          </div>
          <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums block">
            {upcomingList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('past')}
          className={`p-5 sm:p-6 text-left space-y-1.5 border-l border-neutral-border lg:border-l-0 transition-colors duration-150 cursor-pointer ${
            filterTab === 'past' ? 'bg-brand-primary-light/35' : 'hover:bg-neutral-bg/70'
          }`}
        >
          <span className="text-xs text-neutral-text-secondary block">Past visits</span>
          <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums block">
            {pastList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('cancelled')}
          className={`p-5 sm:p-6 text-left space-y-1.5 transition-colors duration-150 cursor-pointer ${
            filterTab === 'cancelled' ? 'bg-brand-primary-light/35' : 'hover:bg-neutral-bg/70'
          }`}
        >
          <span className="text-xs text-neutral-text-secondary block">Cancelled or missed</span>
          <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums block">
            {cancelledList.length}
          </span>
        </button>

        <div className="p-5 sm:p-6 space-y-1.5 border-l border-neutral-border lg:border-l-0">
          <span className="text-xs text-neutral-text-secondary block">Total bookings</span>
          <span className="text-2xl font-semibold text-neutral-text-primary tabular-nums block">
            {appointments.length}
          </span>
        </div>
      </div>

      {/* Filter Controls & Appointments List */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-border pb-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-neutral-border self-start">
            {[
              { id: 'upcoming', label: 'Upcoming', count: upcomingList.length },
              { id: 'past', label: 'Past visits', count: pastList.length },
              { id: 'cancelled', label: 'Cancelled', count: cancelledList.length },
            ].map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-brand-primary text-white'
                      : 'text-neutral-text-secondary hover:text-neutral-text-primary hover:bg-neutral-bg'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-xs tabular-nums ${
                      active ? 'text-teal-100' : 'text-[#748282]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#748282] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, clinic, or ref"
              aria-label="Search appointments"
              className="w-full h-10 pl-9 pr-8 rounded-lg bg-white border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="p-1 rounded-md text-[#748282] hover:text-neutral-text-primary hover:bg-neutral-bg absolute right-2 top-1/2 -translate-y-1/2 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        {/* List Content (Unified Card Design across Upcoming, Past Visits & Cancelled) */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-neutral-border p-5 sm:p-6 space-y-4"
              >
                <div className="h-5 w-36 bg-neutral-bg rounded" />
                <div className="h-16 w-full bg-neutral-bg rounded-xl" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <FetchErrorState
            title="Could not load appointments"
            message={loadError}
            onRetry={fetchAppointments}
          />
        ) : displayedList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-border p-12 text-center space-y-4">
            <div className="w-11 h-11 rounded-xl bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
              <Calendar className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-neutral-text-primary">
                {normalizedQuery
                  ? 'No matching appointments'
                  : filterTab === 'upcoming'
                  ? 'No upcoming appointments'
                  : filterTab === 'past'
                  ? 'No completed visits yet'
                  : 'No cancelled appointments'}
              </h3>
              <p className="text-sm text-neutral-text-secondary max-w-md mx-auto">
                {normalizedQuery
                  ? 'Try clearing your search filter or switching tabs.'
                  : filterTab === 'upcoming'
                  ? 'Explore verified partner clinics and specialists to schedule your next consultation.'
                  : 'Appointments in this status will appear here automatically.'}
              </p>
            </div>
            {filterTab === 'upcoming' && !normalizedQuery && (
              <Link
                to="/doctors"
                className="h-10 px-5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150"
              >
                Browse doctors
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedList.map((apt, idx) => {
              const docProfile = apt.doctorId || {};
              const doctorName = formatDoctorName(docProfile, 'Doctor');
              const specName =
                docProfile.specializationName ||
                docProfile.specializationId?.name ||
                'Medical Specialist';
              const clinic = apt.clinicId || {};
              const dependent = apt.bookedForId;
              const isDependent = apt.bookedForType === 'dependent';
              const slotDate = new Date(apt.slotStart);
              const fee = Number(apt.consultationFee ?? docProfile.consultationFee ?? 500);
              const isElapsedPendingOrConfirmed =
                ['pending', 'confirmed'].includes(apt.status) && slotDate < now;
              const isUpcomingCard =
                ['pending', 'confirmed'].includes(apt.status) && !isElapsedPendingOrConfirmed;
              const isNextScheduled =
                filterTab === 'upcoming' && idx === 0 && !normalizedQuery && isUpcomingCard;
              const hasClinicalRecords =
                Boolean(apt.notes) ||
                (apt.prescription?.medicines?.length || 0) > 0 ||
                (apt.medicalTests?.length || 0) > 0;

              return (
                <div
                  key={apt._id}
                  className={`hero-enter bg-white rounded-2xl border p-5 sm:p-6 space-y-5 transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
                    isNextScheduled
                      ? 'border-brand-primary/30 shadow-[0_8px_24px_rgba(15,92,92,0.06)] hover:border-brand-primary/50'
                      : 'border-neutral-border hover:border-brand-primary/50 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)]'
                  }`}
                >
                  {/* Top Badge Strip + Reference */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {isNextScheduled && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-primary-light text-brand-primary">
                          Next scheduled visit · {getRelativeDayLabel(slotDate)}
                        </span>
                      )}
                      {getStatusBadge(apt)}
                      {(apt.isFollowUp || apt.previousAppointmentId) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-primary-light text-brand-primary">
                          <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                          <span>Follow-up</span>
                        </span>
                      )}
                      {isDependent && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-bg text-neutral-text-secondary border border-neutral-border">
                          For {dependent?.name || 'Dependent'}
                        </span>
                      )}
                      {apt.status === 'completed' && hasClinicalRecords && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-primary-light text-brand-primary">
                          <FileText className="w-3 h-3" strokeWidth={1.5} />
                          <span>Prescription ready</span>
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-[#748282] tabular-nums">
                      #{apt._id?.slice(-6)}
                    </span>
                  </div>

                  {/* Main Row: Tear-Off Calendar Tile + Doctor Info + Actions */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      {/* Tear-Off Calendar Tile */}
                      <div
                        className={`w-16 sm:w-20 py-2.5 rounded-xl text-center shrink-0 ${
                          isUpcomingCard
                            ? 'bg-brand-primary text-white'
                            : 'bg-neutral-bg border border-neutral-border text-neutral-text-primary'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium block ${
                            isUpcomingCard ? 'text-teal-100' : 'text-[#748282]'
                          }`}
                        >
                          {format(slotDate, 'MMM yyyy')}
                        </span>
                        <span className="text-2xl font-semibold tabular-nums leading-tight block">
                          {format(slotDate, 'dd')}
                        </span>
                        <span
                          className={`text-[11px] block ${
                            isUpcomingCard ? 'text-teal-100' : 'text-[#748282]'
                          }`}
                        >
                          {format(slotDate, 'EEE')}
                        </span>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <h2 className="text-lg font-semibold text-neutral-text-primary truncate">
                          {doctorName}
                        </h2>
                        <p className="text-xs font-medium text-brand-primary">{specName}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-text-secondary pt-0.5">
                          <span className="inline-flex items-center gap-1.5 font-medium text-neutral-text-primary tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-brand-primary" strokeWidth={1.5} />
                            {format(slotDate, 'hh:mm a')}
                            {apt.slotEnd
                              ? ` – ${format(new Date(apt.slotEnd), 'hh:mm a')}`
                              : ''}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[#748282]" strokeWidth={1.5} />
                            <span>{clinic.name || docProfile.clinicAddress || 'Partner clinic'}</span>
                          </span>
                          <span className="tabular-nums text-[#748282]">
                            Fee ₹{fee.toLocaleString('en-IN')}
                          </span>
                        </div>
                        {apt.reasonForVisit && (
                          <p className="text-xs text-[#748282] line-clamp-1 pt-0.5">
                            Reason: {apt.reasonForVisit}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isUpcomingCard && (
                        <>
                          <Link
                            to={`/book?rescheduleId=${apt._id}&doctorId=${
                              typeof apt.doctorId === 'object' ? apt.doctorId?._id : apt.doctorId
                            }`}
                            className="h-9 px-3.5 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 transition-colors duration-150"
                          >
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Reschedule</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCancelAppointment(apt);
                              setCancelModalOpen(true);
                            }}
                            className="h-9 px-3.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-xs font-medium text-rose-700 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}

                      {apt.status === 'completed' && (
                        <>
                          <Link
                            to={`/book?doctorId=${
                              typeof apt.doctorId === 'object' ? apt.doctorId?._id : apt.doctorId
                            }&previousAppointmentId=${apt._id}&followUp=true`}
                            className="h-9 px-3.5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150"
                          >
                            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Follow-up</span>
                          </Link>

                          <Link
                            to={`/appointments/${apt._id}#review`}
                            className="h-9 px-3.5 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-neutral-text-primary text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
                          >
                            <Star className="w-3.5 h-3.5 text-brand-accent" strokeWidth={1.5} />
                            <span>Review</span>
                          </Link>
                        </>
                      )}

                      {(apt.status === 'cancelled' || isElapsedPendingOrConfirmed) && (
                        <Link
                          to={`/book?doctorId=${
                            typeof apt.doctorId === 'object' ? apt.doctorId?._id : apt.doctorId
                          }&previousAppointmentId=${apt._id}&rebook=true`}
                          className="h-9 px-3.5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150"
                        >
                          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Book again</span>
                        </Link>
                      )}

                      <Link
                        to={`/appointments/${apt._id}`}
                        className="group h-9 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
                      >
                        <span>View details</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          strokeWidth={1.5}
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancellation Confirmation Modal */}
      {cancelModalOpen && selectedCancelAppointment && (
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
                  <span className="font-medium text-neutral-text-primary">
                    {formatDoctorName(selectedCancelAppointment.doctorId, 'Doctor')}
                  </span>{' '}
                  on{' '}
                  <span className="tabular-nums">
                    {selectedCancelAppointment.slotStart
                      ? format(new Date(selectedCancelAppointment.slotStart), 'EEE, dd MMM yyyy')
                      : 'the scheduled date'}
                  </span>
                  ? This frees the slot immediately.
                </p>
              </div>
            </div>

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
                  setSelectedCancelAppointment(null);
                  setCancelError(null);
                }}
                className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
              >
                Keep appointment
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelAppointment}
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

export default DashboardPage;
