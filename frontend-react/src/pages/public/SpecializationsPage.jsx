import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  HeartPulse,
  Sparkles,
  Baby,
  Activity,
  Stethoscope,
  Brain,
  Eye,
  Ear,
  ArrowRight,
} from 'lucide-react';

import specializationsApi from '../../services/specializations.api.js';
import doctorsApi from '../../services/doctors.api.js';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';

const SPEC_ICON_MAP = {
  Cardiology: HeartPulse,
  Dermatology: Sparkles,
  Pediatrics: Baby,
  Orthopedics: Activity,
  'General Medicine': Stethoscope,
  Neurology: Brain,
  Ophthalmology: Eye,
  'ENT / Otorhinolaryngology': Ear,
};

export function SpecializationsPage() {
  const [specializations, setSpecializations] = useState([]);
  const [doctorCounts, setDoctorCounts] = useState({});
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadSpecs() {
      try {
        const [specsRes, docsRes] = await Promise.allSettled([
          specializationsApi.getSpecializations(),
          doctorsApi.getDoctors({ all: true }),
        ]);

        if (!isMounted) return;

        if (specsRes.status === 'fulfilled' && specsRes.value?.success) {
          setSpecializations(specsRes.value.data.specializations || []);
        }

        if (docsRes.status === 'fulfilled' && docsRes.value?.success) {
          const counts = {};
          const docs = docsRes.value.data?.doctors || [];
          for (const doc of docs) {
            const specObj =
              typeof doc.specializationId === 'object' && doc.specializationId !== null
                ? doc.specializationId
                : {};
            const key = doc.specializationName || specObj.name || '';
            if (key) {
              counts[key] = (counts[key] || 0) + 1;
            }
          }
          setDoctorCounts(counts);
        }
      } catch {
        // Fallback
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSpecs();
    return () => {
      isMounted = false;
    };
  }, []);

  const defaultSpecs = [
    { name: 'Cardiology', description: 'Specialized diagnosis and treatment of cardiovascular and heart conditions.' },
    { name: 'Dermatology', description: 'Comprehensive skin health, therapeutic dermatology and cosmetic consultations.' },
    { name: 'Pediatrics', description: 'Compassionate medical care for infants, growing children and adolescents.' },
    { name: 'Orthopedics', description: 'Treatment of musculoskeletal system, bones, joints, ligaments and sports injuries.' },
    { name: 'General Medicine', description: 'Primary healthcare, diagnostic examinations and preventative chronic illness management.' },
    { name: 'Neurology', description: 'Advanced neurology care for brain, spinal cord and nervous system disorders.' },
    { name: 'Gynecology & Obstetrics', description: 'Women health, prenatal care, reproductive medicine and obstetrics.' },
    { name: 'Ophthalmology', description: 'Comprehensive eye examinations, vision care and surgical consultations.' },
    { name: 'ENT / Otorhinolaryngology', description: 'Ear, nose, throat and head/neck specialist consultations.' },
  ];

  const dataList = specializations.length > 0 ? specializations : defaultSpecs;
  const filteredSpecs = dataList.filter((s) => {
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(search.toLowerCase()));
    const matchesDropdown = !selectedSpec || s.name === selectedSpec;
    return matchesSearch && matchesDropdown;
  });

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-12 pb-20">
      {/* Header (Preserved) */}
      <section className="pt-12 pb-14 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-text-primary tracking-tight">
            Medical Specializations
          </h1>
          <p className="text-base sm:text-lg text-neutral-text-secondary leading-relaxed max-w-2xl mx-auto">
            Explore healthcare disciplines, understand clinical scopes, and connect directly with verified specialists across partner clinics.
          </p>

          {/* Search bar & Specialization Dropdown */}
          <div className="pt-4 max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-neutral-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by keyword or description..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-neutral-border text-sm text-neutral-text-primary placeholder:text-neutral-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary shadow-sm"
              />
            </div>

            <AnimatedSelect
              value={selectedSpec}
              onChange={(val) => setSelectedSpec(val)}
              variant="pill"
              className="sm:w-56 text-left"
              ariaLabel="Filter by specialization"
              placeholder="All Specializations"
              options={[
                { value: '', label: 'All Specializations' },
                ...dataList.map((spec) => ({ value: spec.name, label: spec.name })),
              ]}
            />
          </div>
        </div>
      </section>

      {/* Specializations Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {!loading && (
          <div className="flex items-center justify-between text-xs text-neutral-text-secondary tabular-nums">
            <span>
              Showing <span className="font-semibold text-neutral-text-primary">{filteredSpecs.length}</span>{' '}
              {filteredSpecs.length === 1 ? 'discipline' : 'disciplines'}
            </span>
            {(search || selectedSpec) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedSpec('');
                }}
                className="font-medium text-brand-primary hover:text-brand-primary-hover transition-colors duration-150 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-neutral-border p-6 h-52 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-neutral-bg rounded-lg" />
                  <div className="h-5 w-1/2 bg-neutral-bg rounded" />
                  <div className="h-4 w-full bg-neutral-bg rounded" />
                </div>
                <div className="h-4 w-1/3 bg-neutral-bg rounded" />
              </div>
            ))}
          </div>
        ) : filteredSpecs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-border max-w-md mx-auto p-8 text-center space-y-4">
            <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
              <Stethoscope className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-neutral-text-primary">
                No specializations found
              </h2>
              <p className="text-xs text-neutral-text-secondary">
                Try adjusting your search query or dropdown filter.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedSpec('');
              }}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSpecs.map((spec, i) => {
              const IconComponent = SPEC_ICON_MAP[spec.name] || Stethoscope;
              const specialistCount = doctorCounts[spec.name];

              return (
                <Link
                  key={spec._id || i}
                  to={`/doctors?specialization=${encodeURIComponent(spec._id || spec.name)}`}
                  className="group bg-white rounded-2xl border border-neutral-border p-6 flex flex-col justify-between space-y-6 shadow-[0_1px_2px_rgba(26,46,46,0.04)] hover:border-brand-primary/60 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary transition-colors duration-150">
                        <IconComponent className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      {specialistCount !== undefined && (
                        <span className="text-xs font-medium text-neutral-text-secondary tabular-nums">
                          {specialistCount} {specialistCount === 1 ? 'specialist' : 'specialists'}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="font-semibold text-lg text-neutral-text-primary group-hover:text-brand-primary transition-colors duration-150">
                        {spec.name}
                      </h2>
                      <p className="text-sm text-neutral-text-secondary leading-6 line-clamp-2">
                        {spec.description || 'Specialized clinical diagnosis and treatments.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-neutral-border flex items-center justify-between text-xs font-medium text-brand-primary group-hover:text-brand-primary-hover transition-colors duration-150">
                    <span>Browse specialists</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default SpecializationsPage;
