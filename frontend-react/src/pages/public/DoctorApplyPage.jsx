import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';
import doctorsApi from '../../services/doctors.api.js';
import specializationsApi from '../../services/specializations.api.js';
import clinicsApi from '../../services/clinics.api.js';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';
import FetchErrorState from '../../components/common/FetchErrorState.jsx';
import { getApiErrorMessage } from '../../utils/formatters.js';

export function DoctorApplyPage() {
  const [specializations, setSpecializations] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    clinicId: '',
    specializationId: '',
    qualifications: '',
    licenseNumber: '',
    yearsExperience: '',
    consultationFee: '500',
    clinicAddress: '',
    bio: '',
  });
  const [licenseFile, setLicenseFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submittedClinicName, setSubmittedClinicName] = useState('');
  const [error, setError] = useState(null);

  const loadOptions = useCallback(async (isCancelled = () => false) => {
    setLoadingOptions(true);
    setLoadError(null);
    try {
      const [specRes, clinicRes] = await Promise.all([
        specializationsApi.getSpecializations(),
        clinicsApi.getClinics({ limit: 100 }),
      ]);

      if (isCancelled()) return;

      if (specRes.success) {
        setSpecializations(specRes.data.specializations || []);
      }

      const clinicList = clinicRes.data?.clinics || [];
      setClinics(clinicList);
    } catch (err) {
      if (!isCancelled()) {
        setLoadError(
          getApiErrorMessage(
            err,
            'Unable to load partner clinics and specializations. Please try again.'
          )
        );
      }
    } finally {
      if (!isCancelled()) {
        setLoadingOptions(false);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    loadOptions(() => !isMounted);
    return () => {
      isMounted = false;
    };
  }, [loadOptions]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'clinicId') {
      const match = clinics.find((c) => c._id === value);
      if (match) {
        setSubmittedClinicName(match.name);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setLicenseFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.specializationId) {
      setError('Please select a primary specialization.');
      return;
    }

    if (!formData.clinicId) {
      setError('Please select a healthcare clinic facility.');
      return;
    }

    if (!formData.licenseNumber?.trim()) {
      setError('Please enter your doctor medical license / registration number.');
      return;
    }

    if (!licenseFile) {
      setError('Please upload your official medical registration/license document.');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      data.append('licenseDocument', licenseFile);

      const res = await doctorsApi.applyDoctor(data);
      if (res.success) {
        if (res.data?.clinicName) {
          setSubmittedClinicName(res.data.clinicName);
        }
        setSuccess(true);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit doctor application'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-12 pb-20">
      {/* Header */}
      <section className="bg-white border-b border-neutral-border py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="text-sm font-medium text-brand-primary">Doctor onboarding</p>
          <h1 className="hero-enter text-3xl sm:text-4xl lg:text-5xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Apply to join a partner clinic
          </h1>
          <p className="hero-enter hero-enter-delay-1 text-base text-neutral-text-secondary leading-7 max-w-xl mx-auto">
            Select your preferred clinic facility and submit your medical credentials for review by the clinic administrator.
          </p>
        </div>
      </section>

      {/* Form Container */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-10 shadow-[0_1px_2px_rgba(26,46,46,0.04)]">
          {loadingOptions ? (
            <div className="py-12 text-center space-y-3 text-neutral-text-secondary">
              <div className="w-7 h-7 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs">Loading partner clinics and specializations...</p>
            </div>
          ) : loadError ? (
            <FetchErrorState
              title="Could not load application options"
              message={loadError}
              onRetry={() => loadOptions()}
            />
          ) : success ? (
            <div className="text-center py-8 space-y-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-semantic-success flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-medium text-neutral-text-primary">
                  Application submitted to {submittedClinicName || 'clinic'}
                </h2>
                <p className="text-sm text-neutral-text-secondary max-w-md mx-auto leading-6">
                  Your credentials have been sent directly to{' '}
                  <span className="font-medium text-neutral-text-primary">
                    {submittedClinicName || 'the selected clinic'}
                  </span>
                  . The clinic administrator will review your license and activate your doctor portal account.
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/"
                  className="h-10 px-5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white font-medium text-sm inline-flex items-center justify-center transition-colors duration-150"
                >
                  Return to home
                </Link>
                <Link
                  to="/clinics"
                  className="h-10 px-5 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center transition-colors duration-150"
                >
                  View clinics directory
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Full name (with Dr. title) *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Dr. Rajesh Gupta"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Email address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="doctor@example.com"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Portal password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 8 chars (upper, lower, digit)"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Contact phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary tabular-nums transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Primary specialization *
                  </label>
                  <AnimatedSelect
                    value={formData.specializationId}
                    onChange={(val) =>
                      setFormData((prev) => ({ ...prev, specializationId: val }))
                    }
                    ariaLabel="Primary specialization"
                    placeholder="Select specialization"
                    options={[
                      { value: '', label: 'Select specialization' },
                      ...specializations.map((s) => ({ value: s._id, label: s.name })),
                    ]}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Qualifications *
                  </label>
                  <input
                    type="text"
                    name="qualifications"
                    required
                    value={formData.qualifications}
                    onChange={handleChange}
                    placeholder="MBBS, MD, DM (Cardiology)"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Medical license / registration number *
                  </label>
                  <input
                    type="text"
                    name="licenseNumber"
                    required
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    placeholder="MCI-2018-84729"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary font-mono transition-colors duration-150"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Years of experience
                  </label>
                  <input
                    type="number"
                    name="yearsExperience"
                    min={0}
                    value={formData.yearsExperience}
                    onChange={handleChange}
                    placeholder="10"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary tabular-nums transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Consultation fee (INR) *
                  </label>
                  <input
                    type="number"
                    name="consultationFee"
                    required
                    min={0}
                    value={formData.consultationFee}
                    onChange={handleChange}
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary focus:outline-none focus:border-brand-primary tabular-nums transition-colors duration-150"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <span>Target clinic facility *</span>
                  </label>
                  <AnimatedSelect
                    value={formData.clinicId}
                    onChange={(val) => {
                      setFormData((prev) => ({ ...prev, clinicId: val }));
                      const match = clinics.find((c) => c._id === val);
                      if (match) setSubmittedClinicName(match.name);
                    }}
                    ariaLabel="Target clinic facility"
                    placeholder="Select clinic to join"
                    options={[
                      { value: '', label: 'Select clinic to join' },
                      ...clinics.map((c) => ({
                        value: c._id,
                        label: `${c.name}${
                          c.city ? ` (${c.city})` : c.address?.city ? ` (${c.address.city})` : ''
                        }`,
                      })),
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-text-primary block">
                  Professional bio
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Summarize your clinical focus, treatments offered, and patient approach"
                  className="w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                />
              </div>

              {/* License Document Upload */}
              <div className="space-y-3 p-5 rounded-xl border border-neutral-border bg-neutral-bg">
                <label className="text-xs font-medium text-neutral-text-primary flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                  <span>Medical registration / license document (PDF or image) *</span>
                </label>
                <p className="text-xs text-neutral-text-secondary leading-5">
                  Upload your state medical council registration certificate or proof of qualification for verification.
                </p>
                <input
                  type="file"
                  required
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-neutral-text-secondary file:mr-4 file:h-9 file:px-4 file:rounded-lg file:border file:border-neutral-border file:text-xs file:font-medium file:bg-white file:text-neutral-text-primary hover:file:border-brand-primary cursor-pointer"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'Submitting application...' : 'Submit application for review'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default DoctorApplyPage;
