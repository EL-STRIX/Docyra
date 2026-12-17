import { format } from 'date-fns';
import { Calendar, RotateCcw, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';

export function BookingReviewStep({
  isReschedule,
  queryRescheduleId,
  queryPreviousAppointmentId,
  doctorName,
  spec,
  clinic,
  doctor,
  clinicFullAddress,
  selectedSlot,
  selectedDate,
  bookedForType,
  user,
  selectedDependent,
  reasonForVisit,
  consultationFee,
  bookingInProgress,
  onBack,
  onConfirm,
}) {
  return (
    <div className="hero-enter bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
      <div className="space-y-1 border-b border-neutral-border pb-4">
        <span className="text-xs font-medium text-brand-primary block">
          {isReschedule ? 'Step 2 of 2' : 'Step 3 of 3'}
        </span>
        <h1 className="text-xl sm:text-2xl font-medium text-neutral-text-primary tracking-[-0.01em]">
          {queryRescheduleId ? 'Review and confirm reschedule' : 'Review and confirm appointment'}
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
            <span className="font-semibold text-neutral-text-primary text-right">{doctorName}</span>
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
              <span className="text-xs text-neutral-text-secondary shrink-0">Address</span>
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
              <span className="text-xs text-neutral-text-secondary shrink-0">Reason</span>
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
              <span className="font-mono tabular-nums">Updating #{queryRescheduleId.slice(-8)}</span>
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
            <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
            <div>
              <span className="font-medium text-xs text-neutral-text-primary block">
                Protected slot reservation
              </span>
              <span className="text-xs text-neutral-text-secondary">
                Atomic concurrency locking prevents double-booking
              </span>
            </div>
          </div>
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={1.5} />
        </div>

        <p className="text-xs text-neutral-text-secondary leading-5">
          By confirming this appointment, you agree to Docyra&apos;s cancellation policy. An instant
          appointment confirmation will be generated.
        </p>
      </div>

      <div className="pt-4 flex items-center justify-between border-t border-neutral-border">
        <button
          type="button"
          disabled={bookingInProgress}
          onClick={onBack}
          className="h-10 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>{isReschedule ? 'Change date or slot' : 'Modify details'}</span>
        </button>
        <button
          type="button"
          disabled={bookingInProgress}
          onClick={onConfirm}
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
  );
}

export default BookingReviewStep;
