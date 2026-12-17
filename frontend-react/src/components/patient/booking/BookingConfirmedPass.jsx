import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export function BookingConfirmedPass({
  confirmedAppointment,
  queryRescheduleId,
  queryPreviousAppointmentId,
  doctorName,
  clinic,
  doctor,
  consultationFee,
}) {
  const isRescheduledPass = Boolean(queryRescheduleId || confirmedAppointment.rescheduledAt);

  return (
    <div className="hero-enter max-w-xl mx-auto bg-white rounded-2xl border border-neutral-border overflow-hidden shadow-[0_12px_36px_rgba(26,46,46,0.08)]">
      {/* Pass Header */}
      <div className="p-8 text-center space-y-3 border-b border-dashed border-neutral-border bg-neutral-bg/50">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
        </div>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            {isRescheduledPass ? 'Rescheduled' : 'Confirmed'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            {isRescheduledPass ? 'Appointment rescheduled' : 'Appointment confirmed'}
          </h1>
          <p className="text-sm text-neutral-text-secondary max-w-md mx-auto leading-6">
            {isRescheduledPass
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
            <span className="font-semibold text-neutral-text-primary text-right">{doctorName}</span>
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
          {isRescheduledPass && (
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
  );
}

export default BookingConfirmedPass;
