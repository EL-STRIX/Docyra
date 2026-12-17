import { Link } from 'react-router-dom';
import { AlertCircle, User, Users, ArrowLeft, ArrowRight } from 'lucide-react';
import AnimatedSelect from '../../common/AnimatedSelect.jsx';

export function BookingPatientDetailsStep({
  user,
  queryRescheduleId,
  bookedForType,
  onBookedForTypeChange,
  selectedDependent,
  selectedDependentId,
  onSelectedDependentIdChange,
  dependents,
  dependentOptions,
  reasonForVisit,
  onReasonChange,
  onBack,
  onContinue,
}) {
  return (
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
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" strokeWidth={1.5} />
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
            onClick={() => onBookedForTypeChange('self')}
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
            onClick={() => onBookedForTypeChange('dependent')}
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
                onChange={onSelectedDependentIdChange}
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
          {queryRescheduleId && <span className="text-[#748282]">Locked from original visit</span>}
        </label>
        <textarea
          rows={3}
          disabled={!!queryRescheduleId}
          value={reasonForVisit}
          onChange={(e) => onReasonChange(e.target.value)}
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
          onClick={onBack}
          className="h-10 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-sm font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to slots</span>
        </button>
        <button
          type="button"
          disabled={bookedForType === 'dependent' && !selectedDependentId}
          onClick={onContinue}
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
  );
}

export default BookingPatientDetailsStep;
