import { format } from 'date-fns';
import { Building2, MapPin, Stethoscope, ShieldCheck } from 'lucide-react';

export function BookingPassSidebar({
  queryRescheduleId,
  isReschedule,
  currentStep,
  doctor,
  doctorName,
  spec,
  clinic,
  clinicFullAddress,
  selectedSlot,
  selectedDate,
  bookedForType,
  user,
  selectedDependent,
  consultationFee,
}) {
  return (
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
            Step {isReschedule ? (currentStep === 3 ? 2 : 1) : currentStep}/{isReschedule ? 2 : 3}
          </span>
        </div>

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
                <Building2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" strokeWidth={1.5} />
                <span className="text-neutral-text-primary font-medium">
                  {clinic.name || doctor?.clinicAddress || 'Partner clinic'}
                </span>
              </div>
              {clinicFullAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#748282] shrink-0 mt-0.5" strokeWidth={1.5} />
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
            <p className="text-xs font-medium text-neutral-text-primary">No specialist selected</p>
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
  );
}

export default BookingPassSidebar;
