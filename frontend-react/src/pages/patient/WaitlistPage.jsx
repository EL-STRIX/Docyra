import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  Trash2,
  Building2,
  X,
  Stethoscope,
} from 'lucide-react';
import waitlistApi from '../../services/waitlist.api.js';
import doctorsApi from '../../services/doctors.api.js';
import useSocket from '../../context/useSocket.js';
import useSocketEvent from '../../context/useSocketEvent.js';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';
import FetchErrorState from '../../components/common/FetchErrorState.jsx';
import { formatDoctorName, getApiErrorMessage } from '../../utils/formatters.js';

const getDoctorSubtitle = (doc) => {
  const spec =
    doc.specializationName ||
    (typeof doc.specializationId === 'object' && doc.specializationId !== null
      ? doc.specializationId.name
      : '') ||
    '';
  const clinic =
    doc.clinicName ||
    (typeof doc.clinicId === 'object' && doc.clinicId !== null ? doc.clinicId.name : '') ||
    (doc.clinicAddress
      ? `Independent (${doc.clinicAddress})`
      : doc.isIndependent
      ? 'Independent Practice'
      : '');
  return [spec, clinic].filter(Boolean).join(' · ');
};

export function WaitlistPage() {
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get('doctorId') || '';
  const { addNotification } = useSocket() || {};

  const [waitlists, setWaitlists] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Join modal state
  const [showJoinModal, setShowJoinModal] = useState(!!preselectedDoctorId);
  const [doctorId, setDoctorId] = useState(preselectedDoctorId);
  const [submitting, setSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [confirmRemoveItem, setConfirmRemoveItem] = useState(null);
  const [removeError, setRemoveError] = useState(null);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoadError(null);
    try {
      const [wRes, dRes] = await Promise.allSettled([
        waitlistApi.getMyWaitlists(),
        doctorsApi.getDoctors({ limit: 500, all: true }),
      ]);

      if (wRes.status === 'fulfilled' && wRes.value.success) {
        setWaitlists(wRes.value.data.waitlists || []);
      } else if (wRes.status === 'rejected') {
        setLoadError(
          getApiErrorMessage(wRes.reason, 'Unable to load waitlist alerts right now.')
        );
      }
      if (dRes.status === 'fulfilled' && dRes.value.success) {
        setDoctors(dRes.value.data.doctors || []);
      }
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Unable to load waitlist alerts right now.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useSocketEvent('waitlist:slotAvailable', () => loadData());
  useSocketEvent('appointment:cancelled', () => loadData());

  const sortedDoctors = useMemo(() => {
    return [...doctors].sort((a, b) => {
      const nameA = formatDoctorName(a).toLowerCase();
      const nameB = formatDoctorName(b).toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [doctors]);

  const doctorMap = useMemo(() => {
    const map = new Map();
    doctors.forEach((d) => map.set(d._id, d));
    return map;
  }, [doctors]);

  const activeDoctorIds = useMemo(() => {
    return new Set(
      waitlists
        .filter((w) => ['waiting', 'notified'].includes(w.status))
        .map((w) => (typeof w.doctorId === 'object' ? w.doctorId?._id : w.doctorId))
        .filter(Boolean)
    );
  }, [waitlists]);

  const doctorOptions = useMemo(() => {
    const availableDoctors = sortedDoctors.filter((doc) => !activeDoctorIds.has(doc._id));
    return [
      {
        value: '',
        label:
          availableDoctors.length > 0
            ? 'Select a physician'
            : 'All doctors already on your waitlist',
      },
      ...availableDoctors.map((doc) => {
        const docName = formatDoctorName(doc);
        const details = getDoctorSubtitle(doc);
        return {
          value: doc._id,
          label: details ? `${docName} (${details})` : docName,
        };
      }),
    ];
  }, [sortedDoctors, activeDoctorIds]);

  const handleJoinWaitlist = async (e) => {
    e.preventDefault();
    if (!doctorId) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await waitlistApi.joinWaitlist({
        doctorId,
      });

      if (res.success) {
        setShowJoinModal(false);
        setDoctorId('');
        const selectedDoc = doctors.find((d) => d._id === doctorId);
        const docName = formatDoctorName(selectedDoc);
        const createdEntry = res.data?.waitlist || res.data || {};
        const openCount = Number(createdEntry.openSlotCount || 0);
        loadData();
        if (addNotification) {
          addNotification({
            type: openCount > 0 ? 'waitlist:slotAvailable' : 'waitlist:joined',
            category: 'waitlist',
            title: openCount > 0 ? 'Open Slots Available' : 'Waitlist Joined',
            message:
              openCount > 0
                ? `${docName} currently has ${openCount} open appointment ${
                    openCount === 1 ? 'slot' : 'slots'
                  } available to book.`
                : `You are queued for upcoming openings with ${docName}.`,
            link: '/waitlist',
            actionLabel: 'View Waitlist',
          });
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to join waitlist'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmRemoveItem) return;
    const id = confirmRemoveItem._id;
    setRemoveError(null);
    setRemovingId(id);
    try {
      const res = await waitlistApi.cancelWaitlist(id);
      if (res.success) {
        setWaitlists((prev) => prev.filter((item) => item._id !== id));
        setConfirmRemoveItem(null);
        if (addNotification) {
          addNotification({
            type: 'waitlist:removed',
            category: 'waitlist',
            title: 'Waitlist Cancelled',
            message: 'You have left the waitlist for the requested doctor.',
            link: '/waitlist',
          });
        }
      }
    } catch (err) {
      setRemoveError(getApiErrorMessage(err, 'Failed to remove from waitlist'));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Panel */}
      <div className="hero-enter bg-white rounded-2xl p-6 sm:p-8 border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
              Slot waitlist
            </h1>
            {!loading && (
              <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-lg tabular-nums">
                {waitlists.length} active
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-text-secondary">
            Receive an instant alert as soon as a cancelled or new slot opens with your preferred doctor
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setShowJoinModal(true);
          }}
          className="h-10 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.98] cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Join doctor waitlist</span>
        </button>
      </div>

      {/* Waitlist Cards or Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
              <div className="h-5 w-32 bg-neutral-bg rounded" />
              <div className="h-12 bg-neutral-bg rounded-xl" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <FetchErrorState
          title="Could not load waitlists"
          message={loadError}
          onRetry={loadData}
        />
      ) : waitlists.length === 0 ? (
        <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-12 text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
            <Clock className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-neutral-text-primary">
              No active waitlists
            </h2>
            <p className="text-sm text-neutral-text-secondary max-w-md mx-auto">
              If your preferred specialist has no open appointments, join their queue to get notified first when a slot frees up.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowJoinModal(true)}
            className="h-10 px-5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
          >
            Join a waitlist
          </button>
        </div>
      ) : (
        <div className="hero-enter hero-enter-delay-1 grid grid-cols-1 md:grid-cols-2 gap-6">
          {waitlists.map((w) => {
            const rawDocId = typeof w.doctorId === 'object' ? w.doctorId?._id : w.doctorId;
            const docObj =
              typeof w.doctorId === 'object' && w.doctorId !== null
                ? w.doctorId
                : doctorMap.get(rawDocId) || {};
            const fallbackDoc = doctorMap.get(rawDocId) || {};
            const mergedDoc = { ...fallbackDoc, ...docObj };

            const docUser =
              typeof mergedDoc.userId === 'object' && mergedDoc.userId !== null
                ? mergedDoc.userId
                : {};
            const docName = formatDoctorName({
              name: mergedDoc.name,
              userId: docUser,
              title: mergedDoc.title,
            });
            const spec =
              typeof mergedDoc.specializationId === 'object' && mergedDoc.specializationId !== null
                ? mergedDoc.specializationId
                : {};
            const specName = mergedDoc.specializationName || spec.name || 'Specialist';
            const clinic =
              mergedDoc.clinicName ||
              (typeof mergedDoc.clinicId === 'object' ? mergedDoc.clinicId?.name : '') ||
              (mergedDoc.clinicAddress ? 'Independent Practice' : '');
            const fee = Number(mergedDoc.consultationFee || 0);
            const openSlotCount = Number(w.openSlotCount || 0);
            const isSlotAvailable = openSlotCount > 0 || w.status === 'notified' || !!w.notifiedAt;
            const nextOpening = w.nextOpenSlotStart ? new Date(w.nextOpenSlotStart) : null;
            const avatarInitial =
              docName.replace(/^(dr\.?|prof\.?)\s+/i, '').charAt(0).toUpperCase() || 'D';

            return (
              <div
                key={w._id}
                className="bg-white rounded-2xl border border-neutral-border hover:border-brand-primary/50 p-6 flex flex-col justify-between space-y-5 transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    {isSlotAvailable ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        <span>
                          {openSlotCount > 0
                            ? `Slot available · ${openSlotCount} open`
                            : 'Slot available'}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>Waiting for opening</span>
                      </span>
                    )}
                    <span className="text-xs text-[#748282] tabular-nums">
                      Joined {w.createdAt ? format(new Date(w.createdAt), 'dd MMM yyyy') : ''}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                      {avatarInitial}
                    </div>
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-base text-neutral-text-primary truncate">
                          {docName}
                        </h3>
                        {fee > 0 && (
                          <span className="text-xs font-semibold text-neutral-text-primary tabular-nums shrink-0">
                            ₹{fee.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-brand-primary">{specName}</p>
                      {clinic && (
                        <p className="text-xs text-neutral-text-secondary flex items-center gap-1.5 truncate pt-0.5">
                          <Building2
                            className="w-3.5 h-3.5 text-[#748282] shrink-0"
                            strokeWidth={1.5}
                          />
                          <span className="truncate">{clinic}</span>
                        </p>
                      )}
                      {nextOpening && (
                        <p className="text-xs text-emerald-700 font-medium tabular-nums pt-0.5">
                          Next opening: {format(nextOpening, 'EEE, dd MMM · hh:mm a')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-neutral-border flex items-center justify-between gap-3">
                  <Link
                    to={`/doctors/${rawDocId}`}
                    className="group h-9 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150"
                  >
                    <span>{isSlotAvailable ? 'Book open slot' : 'View calendar'}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setConfirmRemoveItem({ id: w._id, _id: w._id, docName })}
                    disabled={removingId === w._id}
                    className="h-9 px-3 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{removingId === w._id ? 'Removing...' : 'Remove'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiet 3-Step Guide */}
      <div className="bg-white rounded-2xl border border-neutral-border grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-border">
        {[
          {
            step: '1',
            title: 'Pick your specialist',
            desc: 'Join the queue for any physician whose near-term slots are currently booked.',
          },
          {
            step: '2',
            title: 'Instant opening alert',
            desc: 'Get notified immediately when an existing booking cancels or new slots release.',
          },
          {
            step: '3',
            title: 'Reserve from calendar',
            desc: 'Open the doctor’s live slot grid directly from your alert to lock the time.',
          },
        ].map((item) => (
          <div key={item.step} className="p-5 sm:p-6 flex items-start gap-3.5">
            <span className="w-7 h-7 rounded-lg bg-neutral-bg border border-neutral-border text-xs font-semibold text-brand-primary flex items-center justify-center shrink-0 tabular-nums">
              {item.step}
            </span>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-text-primary">{item.title}</h3>
              <p className="text-xs text-neutral-text-secondary leading-5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Join Waitlist Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 bg-[#1A2E2E]/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-fadeIn bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 max-w-md w-full space-y-5 shadow-[0_20px_48px_rgba(26,46,46,0.16)]">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h3 className="text-lg font-semibold text-neutral-text-primary">
                Join doctor waitlist
              </h3>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#748282] hover:text-neutral-text-primary hover:bg-neutral-bg transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleJoinWaitlist} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-text-primary flex items-center justify-between">
                  <span>Physician</span>
                  <span className="text-[#748282] tabular-nums">
                    {sortedDoctors.length} available
                  </span>
                </label>
                <AnimatedSelect
                  value={doctorId}
                  onChange={setDoctorId}
                  options={doctorOptions}
                  placeholder="Select a physician"
                  ariaLabel="Select physician for waitlist"
                  icon={Stethoscope}
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-border">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !doctorId}
                  className="h-9 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-sm font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Joining...' : 'Join waitlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Removal Modal */}
      {confirmRemoveItem && (
        <div className="fixed inset-0 z-50 bg-[#1A2E2E]/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-fadeIn bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 max-w-md w-full space-y-5 shadow-[0_20px_48px_rgba(26,46,46,0.16)]">
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-neutral-text-primary">Leave waitlist</h3>
              <p className="text-sm text-neutral-text-secondary leading-5">
                Remove{' '}
                <span className="font-medium text-neutral-text-primary">
                  {confirmRemoveItem.docName}
                </span>{' '}
                from your slot waitlist? You will stop receiving opening alerts for this physician.
              </p>
            </div>

            {removeError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{removeError}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-border">
              <button
                type="button"
                onClick={() => {
                  setConfirmRemoveItem(null);
                  setRemoveError(null);
                }}
                className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
              >
                Keep waitlist
              </button>
              <button
                type="button"
                disabled={removingId === confirmRemoveItem._id}
                onClick={handleConfirmRemove}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                <span>{removingId === confirmRemoveItem._id ? 'Removing...' : 'Remove'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WaitlistPage;
