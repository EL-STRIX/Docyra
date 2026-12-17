import { Building2, Search, X, Stethoscope, ArrowRight } from 'lucide-react';
import AnimatedSelect from '../../common/AnimatedSelect.jsx';
import RatingStars from '../../common/RatingStars.jsx';
import { formatDoctorName } from '../../../utils/formatters.js';

export function BookingDoctorDirectory({
  selectedClinicFilter,
  onClinicFilterChange,
  clinicOptions,
  doctorSearch,
  onDoctorSearchChange,
  filteredDoctors,
  onSelectDoctor,
}) {
  return (
    <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-medium text-brand-primary block">Step 1 of 3</span>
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
            onChange={onClinicFilterChange}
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
              onChange={(e) => onDoctorSearchChange(e.target.value)}
              placeholder="Name, department, or clinic"
              aria-label="Search physician or specialty"
              className="w-full h-11 pl-9 pr-8 rounded-lg border border-neutral-border bg-white text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary"
            />
            {doctorSearch && (
              <button
                type="button"
                onClick={() => onDoctorSearchChange('')}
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
          <span className="font-medium text-neutral-text-primary">Available specialists</span>
          <span className="tabular-nums text-[#748282]">
            {filteredDoctors.length} {filteredDoctors.length === 1 ? 'doctor' : 'doctors'}
          </span>
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="p-8 text-center bg-neutral-bg rounded-xl border border-neutral-border space-y-2">
            <Stethoscope className="w-6 h-6 text-[#748282] mx-auto" strokeWidth={1.5} />
            <p className="text-sm font-medium text-neutral-text-primary">No matching doctors</p>
            <p className="text-xs text-neutral-text-secondary">
              Try clearing your search or selecting a different clinic.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredDoctors.map((doc) => {
              const docItemName = formatDoctorName(doc);
              const initialChar =
                docItemName.replace(/^dr\.?\s+/i, '').charAt(0).toUpperCase() || 'D';
              const s =
                typeof doc.specializationId === 'object' && doc.specializationId !== null
                  ? doc.specializationId
                  : {};
              const specItemName = doc.specializationName || s.name || 'Specialist';
              const c =
                typeof doc.clinicId === 'object' && doc.clinicId !== null ? doc.clinicId : {};
              const clinicItemName =
                doc.clinicName || c.name || doc.clinicAddress || 'Partner clinic';
              const fee = Number(doc.consultationFee || 500);

              return (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => onSelectDoctor(doc)}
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
                        <Building2 className="w-3.5 h-3.5 text-[#748282] shrink-0" strokeWidth={1.5} />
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
  );
}

export default BookingDoctorDirectory;
