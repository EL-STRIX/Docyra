import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Building2, Calendar, Clock, RotateCcw, Check, ArrowRight } from 'lucide-react';

export function BookingSlotSelector({
  doctor,
  doctorName,
  spec,
  clinic,
  slotDuration,
  consultationFee,
  queryRescheduleId,
  queryPreviousAppointmentId,
  isReschedule,
  onClearDoctor,
  availableDates,
  selectedDate,
  onSelectDate,
  loadingSlots,
  slots,
  filteredSlots,
  openSlotsCount,
  timePeriod,
  onTimePeriodChange,
  selectedDoctorId,
  selectedSlotId,
  selectedSlot,
  onSelectSlot,
  onContinue,
}) {
  return (
    <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
      {/* Selected Doctor Header */}
      <div className="p-4 sm:p-5 rounded-xl bg-neutral-bg border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-lg shrink-0">
            {doctorName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() || 'D'}
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-base text-neutral-text-primary">{doctorName}</h2>
              <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-md">
                {spec.name || 'Specialist'}
              </span>
            </div>
            <p className="text-xs text-neutral-text-secondary flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#748282] shrink-0" strokeWidth={1.5} />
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
            onClick={onClearDoctor}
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
                onClick={() => onSelectDate(dateStr)}
                className={`py-2.5 px-3 rounded-xl border text-center transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                  isSelected
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'bg-neutral-bg text-neutral-text-primary border-neutral-border hover:border-brand-primary'
                }`}
              >
                <span className={`text-xs block ${isSelected ? 'text-teal-100' : 'text-[#748282]'}`}>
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
                    onClick={() => onTimePeriodChange(period.id)}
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
              <div key={n} className="h-11 rounded-lg bg-neutral-bg border border-neutral-border" />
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
                Select another day above or join the waitlist to get notified when a slot opens.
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
                  All consultation slots on {format(new Date(selectedDate), 'dd MMM')} are booked.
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
                      onClick={() => onSelectSlot(slot)}
                      className={`h-11 px-3 rounded-lg border text-xs font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-brand-primary text-white border-brand-primary'
                          : 'bg-white text-neutral-text-primary border-neutral-border hover:border-brand-primary hover:bg-brand-primary-light/50'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      ) : (
                        <Clock className="w-3.5 h-3.5 shrink-0 text-brand-primary" strokeWidth={1.5} />
                      )}
                      <span className="truncate">
                        {format(new Date(slot.slotStart), 'hh:mm a')}
                        {slot.slotEnd ? ` – ${format(new Date(slot.slotEnd), 'hh:mm a')}` : ''}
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
          onClick={onContinue}
          className="group h-10 px-6 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
        >
          <span>{isReschedule ? 'Continue to review' : 'Continue to patient details'}</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.5}
          />
        </button>
      </div>
    </div>
  );
}

export default BookingSlotSelector;
