import { useState, useEffect } from 'react';
import {
  User,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Lock,
  HeartPulse,
  Phone,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import useAuth from '../../context/useAuth.js';
import useSocket from '../../context/useSocket.js';
import usersApi from '../../services/users.api.js';
import authApi from '../../services/auth.api.js';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';
import { getApiErrorMessage } from '../../utils/formatters.js';

const BLOOD_GROUP_OPTIONS = [
  { value: '', label: 'Select blood group' },
  { value: 'A+', label: 'A+ (A positive)' },
  { value: 'A-', label: 'A- (A negative)' },
  { value: 'B+', label: 'B+ (B positive)' },
  { value: 'B-', label: 'B- (B negative)' },
  { value: 'AB+', label: 'AB+ (AB positive)' },
  { value: 'AB-', label: 'AB- (AB negative)' },
  { value: 'O+', label: 'O+ (O positive)' },
  { value: 'O-', label: 'O- (O negative)' },
  { value: 'unknown', label: 'Unknown' },
];

const GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const parseDob = (dob) => {
  if (!dob) return '';
  try {
    const d = new Date(dob);
    return !isNaN(d.getTime()) ? format(d, 'yyyy-MM-dd') : '';
  } catch {
    return '';
  }
};

export function ProfilePage() {
  const { user, refreshProfile, updateUser } = useAuth();
  const { addNotification } = useSocket() || {};

  // Personal Information
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Medical & Clinical Information
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || '');
  const [dateOfBirth, setDateOfBirth] = useState(parseDob(user?.dateOfBirth));
  const [gender, setGender] = useState(user?.gender || 'prefer_not_to_say');
  const [allergies, setAllergies] = useState(user?.allergies || '');
  const [chronicConditions, setChronicConditions] = useState(user?.chronicConditions || '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    user?.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    user?.emergencyContactPhone || ''
  );
  const [heightCm, setHeightCm] = useState(user?.heightCm ? String(user.heightCm) : '');
  const [weightKg, setWeightKg] = useState(user?.weightKg ? String(user.weightKg) : '');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);

  // 2FA state
  const [twoFactorSetupData, setTwoFactorSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState(null);
  const [twoFactorSuccess, setTwoFactorSuccess] = useState('');

  // Disable 2FA modal state
  const [disableModalOpen, setDisableModalOpen] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [disableError, setDisableError] = useState(null);
  const [disabling2FA, setDisabling2FA] = useState(false);

  // Sync state when user object updates
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setBloodGroup(user.bloodGroup || '');
      setDateOfBirth(parseDob(user.dateOfBirth));
      setGender(user.gender || 'prefer_not_to_say');
      setAllergies(user.allergies || '');
      setChronicConditions(user.chronicConditions || '');
      setEmergencyContactName(user.emergencyContactName || '');
      setEmergencyContactPhone(user.emergencyContactPhone || '');
      setHeightCm(user.heightCm ? String(user.heightCm) : '');
      setWeightKg(user.weightKg ? String(user.weightKg) : '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(false);
    setSavingProfile(true);

    try {
      const payload = {
        name: (name || '').trim(),
        phone: phone ? phone.trim() : null,
        timezone: 'Asia/Kolkata',
        bloodGroup: bloodGroup || null,
        dateOfBirth: dateOfBirth || null,
        gender: gender || null,
        allergies: (allergies || '').trim(),
        chronicConditions: (chronicConditions || '').trim(),
        emergencyContactName: (emergencyContactName || '').trim(),
        emergencyContactPhone: (emergencyContactPhone || '').trim(),
        heightCm: heightCm ? parseFloat(heightCm) : null,
        weightKg: weightKg ? parseFloat(weightKg) : null,
      };

      const res = await usersApi.updateProfile(payload);
      if (res.success) {
        setProfileSuccess(true);
        if (res.data?.user && updateUser) {
          updateUser(res.data.user);
        }
        await refreshProfile();
        if (addNotification) {
          addNotification({
            type: 'profile:updated',
            category: 'profile',
            title: 'Medical Profile Updated',
            message: 'Your personal and diagnostic medical details have been saved.',
            link: '/profile',
            actionLabel: 'View Profile',
          });
        }
      }
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleStart2FASetup = async () => {
    setTwoFactorError(null);
    setTwoFactorSuccess('');
    setTwoFactorLoading(true);

    try {
      const res = await authApi.setup2FA();
      if (res.success) {
        setTwoFactorSetupData(res.data);
      }
    } catch (err) {
      setTwoFactorError(getApiErrorMessage(err, 'Failed to initialize 2FA setup'));
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setTwoFactorError(null);
    setTwoFactorLoading(true);

    try {
      const res = await authApi.verify2FA({
        code: totpCode,
        secret: twoFactorSetupData?.secret,
      });

      if (res.success) {
        setTwoFactorSuccess('Two-factor authentication enabled.');
        setTwoFactorSetupData(null);
        setTotpCode('');
        refreshProfile();
        if (addNotification) {
          addNotification({
            type: 'security:2fa_enabled',
            category: 'security',
            title: '2FA Protection Enabled',
            message: 'Two-factor authenticator app protection is now active on your account.',
            link: '/profile',
            actionLabel: 'Security Settings',
          });
        }
      }
    } catch (err) {
      setTwoFactorError(getApiErrorMessage(err, 'Invalid 2FA verification code'));
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleConfirmDisable2FA = async (e) => {
    e.preventDefault();
    if (disableCode.length !== 6) return;
    setDisableError(null);
    setDisabling2FA(true);

    try {
      const res = await authApi.disable2FA({ code: disableCode });
      if (res.success) {
        setDisableModalOpen(false);
        setDisableCode('');
        setTwoFactorSuccess('Two-factor authentication disabled.');
        refreshProfile();
        if (addNotification) {
          addNotification({
            type: 'security:2fa_disabled',
            category: 'security',
            title: '2FA Disabled',
            message: 'Two-factor authentication has been turned off for your account.',
            link: '/profile',
            actionLabel: 'Security Settings',
          });
        }
      }
    } catch (err) {
      setDisableError(getApiErrorMessage(err, 'Failed to disable 2FA'));
    } finally {
      setDisabling2FA(false);
    }
  };

  const ageYears = (() => {
    if (!dateOfBirth) return null;
    const parsed = new Date(dateOfBirth);
    if (isNaN(parsed.getTime())) return null;
    const yrs = differenceInYears(new Date(), parsed);
    return yrs >= 0 && yrs <= 120 ? yrs : null;
  })();

  const bmiValue = (() => {
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    if (!h || !w || h <= 0) return null;
    const meters = h / 100;
    return (w / (meters * meters)).toFixed(1);
  })();

  const initialChar = (name || user?.name || 'P').charAt(0).toUpperCase();

  return (
    <div className="space-y-8 pb-16">
      {/* Header Panel */}
      <div className="hero-enter bg-white rounded-2xl p-6 sm:p-8 border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Profile &amp; medical details
          </h1>
          <p className="text-sm text-neutral-text-secondary">
            Manage personal contact details, baseline clinical metrics, and authenticator security
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user?.twoFactorEnabled ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>2FA protected</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>2FA disabled</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Form: Personal & Medical Details (8 Columns) */}
        <div className="hero-enter hero-enter-delay-1 lg:col-span-8">
          <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 border-b border-neutral-border pb-4">
              <div className="w-10 h-10 rounded-xl bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                <User className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-neutral-text-primary">
                  Personal &amp; contact details
                </h2>
                <p className="text-xs text-neutral-text-secondary">
                  Identification shared with clinics when booking consultations
                </p>
              </div>
            </div>

            {profileSuccess && (
              <div className="animate-fadeIn p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={1.5} />
                <span>Profile and medical details saved</span>
              </div>
            )}

            {profileError && (
              <div className="animate-fadeIn p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-6">
              {/* Account Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Email address <span className="text-[#748282]">(Read-only)</span>
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm bg-neutral-bg text-neutral-text-secondary cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full legal name"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone
                      className="w-4 h-4 text-[#748282] absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 pl-9 pr-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] tabular-nums focus:outline-none focus:border-brand-primary bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Clinical Vitals & Records */}
              <div className="pt-6 border-t border-neutral-border space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-neutral-bg border border-neutral-border text-brand-primary flex items-center justify-center shrink-0">
                    <HeartPulse className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-text-primary">
                      Clinical baseline &amp; vitals
                    </h3>
                    <p className="text-xs text-neutral-text-secondary">
                      Assists physicians with triage, prescriptions, and allergy screening
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Blood Group */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Blood group
                    </label>
                    <AnimatedSelect
                      value={bloodGroup}
                      onChange={setBloodGroup}
                      options={BLOOD_GROUP_OPTIONS}
                      placeholder="Select blood group"
                      ariaLabel="Select blood group"
                    />
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Date of birth
                    </label>
                    <div className="relative">
                      <Calendar
                        className="w-4 h-4 text-[#748282] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        type="date"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full h-11 pl-9 pr-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary tabular-nums focus:outline-none focus:border-brand-primary bg-white"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Gender
                    </label>
                    <AnimatedSelect
                      value={gender}
                      onChange={setGender}
                      options={GENDER_OPTIONS}
                      placeholder="Select gender"
                      ariaLabel="Select biological gender"
                    />
                  </div>
                </div>

                {/* Height & Weight */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="30"
                      max="250"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      placeholder="168"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] tabular-nums focus:outline-none focus:border-brand-primary bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="2"
                      max="300"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      placeholder="64"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] tabular-nums focus:outline-none focus:border-brand-primary bg-white"
                    />
                  </div>
                </div>

                {/* Allergies */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary flex items-center justify-between">
                    <span>Known drug &amp; food allergies</span>
                    <span className="text-[#748282] font-normal">Prescription safety</span>
                  </label>
                  <textarea
                    rows={2}
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="Penicillin, aspirin, peanuts, or None"
                    className="w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                  />
                </div>

                {/* Chronic Conditions */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary flex items-center justify-between">
                    <span>Pre-existing conditions</span>
                    <span className="text-[#748282] font-normal">Clinical history</span>
                  </label>
                  <textarea
                    rows={2}
                    value={chronicConditions}
                    onChange={(e) => setChronicConditions(e.target.value)}
                    placeholder="Hypertension, diabetes, asthma, or None"
                    className="w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="pt-6 border-t border-neutral-border space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-text-primary">
                    Emergency contact
                  </h3>
                  <p className="text-xs text-neutral-text-secondary">
                    Primary contact notified during urgent clinic visits
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Contact name
                    </label>
                    <input
                      type="text"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      placeholder="Full name (relationship)"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Emergency phone
                    </label>
                    <input
                      type="tel"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] tabular-nums focus:outline-none focus:border-brand-primary bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-neutral-border flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="h-10 px-6 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-medium inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>{savingProfile ? 'Saving changes...' : 'Save changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar: Clinical Snapshot & 2FA Security (4 Columns) */}
        <aside className="hero-enter hero-enter-delay-2 lg:col-span-4 space-y-6">
          {/* Patient Clinical Snapshot */}
          <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
            <div className="flex items-center gap-3.5 border-b border-neutral-border pb-4">
              <div className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center font-medium text-base shrink-0">
                {initialChar}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-neutral-text-primary truncate">
                  {name || user?.name || 'Patient'}
                </h2>
                <p className="text-xs text-[#748282] truncate">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-neutral-bg border border-neutral-border space-y-0.5">
                <span className="text-[#748282] block">Blood group</span>
                <span className="font-semibold text-neutral-text-primary text-sm">
                  {bloodGroup || 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-bg border border-neutral-border space-y-0.5">
                <span className="text-[#748282] block">Age</span>
                <span className="font-semibold text-neutral-text-primary text-sm tabular-nums">
                  {ageYears !== null ? `${ageYears} yrs` : 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-bg border border-neutral-border space-y-0.5">
                <span className="text-[#748282] block">Height / Weight</span>
                <span className="font-semibold text-neutral-text-primary text-sm tabular-nums">
                  {heightCm || weightKg
                    ? `${heightCm ? `${heightCm} cm` : '-'} · ${weightKg ? `${weightKg} kg` : '-'}`
                    : 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-bg border border-neutral-border space-y-0.5">
                <span className="text-[#748282] block">BMI</span>
                <span className="font-semibold text-neutral-text-primary text-sm tabular-nums">
                  {bmiValue || 'Not set'}
                </span>
              </div>
            </div>
          </div>

          {/* Security & 2FA Card */}
          <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-neutral-border pb-3.5">
              <KeyRound className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-neutral-text-primary">
                Two-factor authentication
              </h2>
            </div>

            <p className="text-xs text-neutral-text-secondary leading-5">
              Require a 6-digit TOTP code from Google Authenticator, Authy, or 1Password on sign-in.
            </p>

            {twoFactorSuccess && (
              <div className="animate-fadeIn p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={1.5} />
                <span>{twoFactorSuccess}</span>
              </div>
            )}

            {twoFactorError && (
              <div className="animate-fadeIn p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{twoFactorError}</span>
              </div>
            )}

            {user?.twoFactorEnabled ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-3">
                  <ShieldCheck
                    className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-semibold text-emerald-900">2FA is active</h3>
                    <p className="text-xs text-emerald-800 leading-5">
                      Your account is protected with TOTP verification.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDisableError(null);
                    setDisableCode('');
                    setDisableModalOpen(true);
                  }}
                  className="w-full h-9 px-4 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-medium transition-colors duration-150 cursor-pointer"
                >
                  Disable two-factor authentication
                </button>
              </div>
            ) : twoFactorSetupData ? (
              <form onSubmit={handleVerify2FA} className="space-y-4">
                <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border text-center space-y-3">
                  <p className="text-xs font-medium text-neutral-text-primary">
                    1. Scan QR code in your authenticator app
                  </p>
                  <img
                    src={twoFactorSetupData.qrCodeUrl}
                    alt="2FA QR Code"
                    className="w-40 h-40 mx-auto rounded-lg border border-neutral-border bg-white p-1"
                  />
                  <p className="text-xs text-neutral-text-secondary">
                    Manual key:{' '}
                    <code className="bg-white px-1.5 py-0.5 rounded border border-neutral-border font-mono select-all text-neutral-text-primary">
                      {twoFactorSetupData.secret}
                    </code>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    2. Enter 6-digit verification code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full h-11 px-3 rounded-lg border border-neutral-border text-center font-mono text-base font-semibold tracking-[0.2em] tabular-nums text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTwoFactorSetupData(null)}
                    className="h-9 px-3 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-xs font-medium text-neutral-text-primary flex-1 transition-colors duration-150 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={twoFactorLoading || totpCode.length !== 6}
                    className="h-9 px-4 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary text-xs font-semibold flex-1 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {twoFactorLoading ? 'Verifying...' : 'Activate 2FA'}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={handleStart2FASetup}
                disabled={twoFactorLoading}
                className="w-full h-10 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
                <span>{twoFactorLoading ? 'Loading QR...' : 'Enable authenticator 2FA'}</span>
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Disable 2FA Modal */}
      {disableModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1A2E2E]/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-fadeIn bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 max-w-md w-full space-y-5 shadow-[0_20px_48px_rgba(26,46,46,0.16)]">
            <div className="flex items-start justify-between gap-3 border-b border-neutral-border pb-3">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-neutral-text-primary">
                  Disable two-factor authentication
                </h3>
                <p className="text-xs text-neutral-text-secondary">
                  Enter the current 6-digit code from your authenticator app to confirm.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDisableModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#748282] hover:text-neutral-text-primary hover:bg-neutral-bg transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {disableError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{disableError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmDisable2FA} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-text-primary block">
                  6-digit TOTP code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full h-11 px-3 rounded-lg border border-neutral-border text-center font-mono text-base font-semibold tracking-[0.2em] tabular-nums text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-border">
                <button
                  type="button"
                  onClick={() => setDisableModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={disabling2FA || disableCode.length !== 6}
                  className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50"
                >
                  {disabling2FA ? 'Disabling...' : 'Disable 2FA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;
