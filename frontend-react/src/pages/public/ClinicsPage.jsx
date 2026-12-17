import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Building2,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import clinicsApi from '../../services/clinics.api.js';
import { formatAddress } from '../../utils/formatAddress.js';
import { getApiErrorMessage } from '../../utils/formatters.js';
import FetchErrorState from '../../components/common/FetchErrorState.jsx';

export function ClinicsPage() {
  const [clinics, setClinics] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const dropdownRef = useRef(null);

  const loadClinics = async (isCancelled = () => false) => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await clinicsApi.getClinics();
      if (!isCancelled() && res.success) {
        setClinics(res.data.clinics || []);
      }
    } catch (err) {
      if (!isCancelled()) {
        setLoadError(getApiErrorMessage(err, 'Unable to load clinics right now.'));
      }
    } finally {
      if (!isCancelled()) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let isMounted = true;
    loadClinics(() => !isMounted);
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCityMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setCityMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const cities = Array.from(new Set(clinics.map((c) => c.city).filter(Boolean))).sort();

  const filteredClinics = clinics.filter((c) => {
    const addr = formatAddress(c.address, '');
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      addr.toLowerCase().includes(search.toLowerCase()) ||
      (c.city && c.city.toLowerCase().includes(search.toLowerCase()));
    const matchesCity = !selectedCity || c.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  return (
    <div className="space-y-16 pb-20">
      {/* Header */}
      <section className="pt-12 pb-14 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-text-primary tracking-tight">
            Partner Healthcare Clinics
          </h1>
          <p className="text-base sm:text-lg text-neutral-text-secondary leading-relaxed max-w-2xl mx-auto">
            Discover accredited partner clinics with dedicated staff, verified medical facilities, and live appointment booking.
          </p>

          {/* Search and Animated City Dropdown */}
          <div className="pt-4 max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-neutral-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clinics by name or area..."
                aria-label="Search clinics by name or area"
                className="w-full pl-11 pr-10 py-3 rounded-full bg-white border border-neutral-border text-sm text-neutral-text-primary placeholder:text-neutral-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary shadow-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="p-1 rounded-full text-neutral-text-secondary hover:text-neutral-text-primary hover:bg-neutral-bg absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-150 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {cities.length > 0 && (
              <div ref={dropdownRef} className="relative w-full sm:w-48 text-left">
                <button
                  type="button"
                  onClick={() => setCityMenuOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={cityMenuOpen}
                  className={`w-full px-4 py-3 rounded-full bg-white border text-sm text-neutral-text-primary flex items-center justify-between gap-2 shadow-sm cursor-pointer transition-[border-color,box-shadow] duration-150 ${
                    cityMenuOpen
                      ? 'border-brand-primary ring-2 ring-brand-primary/20'
                      : 'border-neutral-border hover:border-brand-primary/70'
                  }`}
                >
                  <span className="truncate">{selectedCity || 'All Cities'}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-text-secondary shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      cityMenuOpen ? 'rotate-180 text-brand-primary' : ''
                    }`}
                  />
                </button>

                <div
                  role="listbox"
                  aria-label="Filter clinics by city"
                  className={`absolute right-0 mt-2 w-full bg-white rounded-2xl border border-neutral-border shadow-[0_8px_24px_rgba(26,46,46,0.1)] p-1.5 z-30 origin-top transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    cityMenuOpen
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 -translate-y-1.5 pointer-events-none'
                  }`}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedCity === ''}
                    onClick={() => {
                      setSelectedCity('');
                      setCityMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors duration-150 cursor-pointer ${
                      selectedCity === ''
                        ? 'bg-brand-primary-light text-brand-primary font-medium'
                        : 'text-neutral-text-primary hover:bg-neutral-bg'
                    }`}
                  >
                    <span>All Cities</span>
                    {selectedCity === '' && <Check className="w-4 h-4 text-brand-primary" />}
                  </button>
                  {cities.map((city) => {
                    const isActive = selectedCity === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setSelectedCity(city);
                          setCityMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-brand-primary-light text-brand-primary font-medium'
                            : 'text-neutral-text-primary hover:bg-neutral-bg'
                        }`}
                      >
                        <span>{city}</span>
                        {isActive && <Check className="w-4 h-4 text-brand-primary" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Clinics Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="text-center py-20 text-neutral-text-secondary">
            <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm">Loading partner clinics...</p>
          </div>
        ) : loadError ? (
          <FetchErrorState
            title="Could not load partner clinics"
            message={loadError}
            onRetry={() => loadClinics()}
          />
        ) : filteredClinics.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-neutral-border max-w-md mx-auto p-8 space-y-3">
            <Building2 className="w-10 h-10 text-neutral-text-secondary mx-auto" />
            <p className="text-base font-semibold text-neutral-text-primary">No partner clinics found</p>
            <p className="text-xs text-neutral-text-secondary">Try searching with different keywords or city filters.</p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCity('');
              }}
              className="btn-outline text-xs mt-2"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClinics.map((clinic) => {
              const doctorCount = clinic.doctorCount ?? clinic.doctorsCount;
              const fullAddress = [
                formatAddress(clinic.address, ''),
                clinic.city,
                clinic.state,
                clinic.postalCode,
              ]
                .filter(Boolean)
                .join(', ');

              return (
                <div
                  key={clinic._id}
                  className="bg-white rounded-2xl border border-neutral-border p-6 flex flex-col justify-between space-y-6 shadow-[0_1px_2px_rgba(26,46,46,0.04)] hover:border-brand-primary/60 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] transition-[border-color,box-shadow] duration-150"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-neutral-text-secondary">
                        {clinic.city || 'India'}
                      </span>
                      <span className="inline-flex items-center gap-2 text-semantic-success font-medium">
                        <span className="w-2 h-2 rounded-full bg-semantic-success" />
                        Verified
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-neutral-text-primary leading-snug">
                        {clinic.name}
                      </h3>
                      <div className="flex items-start gap-2 text-xs text-neutral-text-secondary">
                        <MapPin className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" strokeWidth={1.5} />
                        <span className="leading-5">{fullAddress || 'Address available at clinic'}</span>
                      </div>
                    </div>

                    {(clinic.contactPhone || clinic.contactEmail) && (
                      <div className="space-y-2 text-xs text-neutral-text-secondary">
                        {clinic.contactPhone && (
                          <div className="flex items-center gap-2 tabular-nums">
                            <Phone className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                            <span>{clinic.contactPhone}</span>
                          </div>
                        )}
                        {clinic.contactEmail && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                            <span className="truncate">{clinic.contactEmail}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-neutral-border flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-neutral-text-secondary tabular-nums">
                      {doctorCount !== undefined
                        ? `${doctorCount} ${doctorCount === 1 ? 'Doctor' : 'Doctors'}`
                        : 'Specialist Team'}
                    </span>
                    <Link
                      to={`/clinics/${clinic._id}`}
                      className="group h-9 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-xs inline-flex items-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
                    >
                      <span>View Roster</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default ClinicsPage;
