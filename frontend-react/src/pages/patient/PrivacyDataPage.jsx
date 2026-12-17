import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Download, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import usersApi from '../../services/users.api.js';
import useAuth from '../../context/useAuth.js';
import useSocket from '../../context/useSocket.js';
import { getApiErrorMessage } from '../../utils/formatters.js';

export function PrivacyDataPage() {
  const { user, refreshProfile } = useAuth();
  const { addNotification } = useSocket() || {};
  const [downloading, setDownloading] = useState(false);
  const [consentUpdating, setConsentUpdating] = useState(false);
  const [consentSuccess, setConsentSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleExportData = async () => {
    setError(null);
    setDownloading(true);

    try {
      const res = await usersApi.exportMyData();
      if (res.success) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], {
          type: 'application/json',
        });
        const objectUrl = URL.createObjectURL(blob);
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', objectUrl);
        downloadAnchor.setAttribute('download', `docyra-patient-archive-${Date.now()}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        URL.revokeObjectURL(objectUrl);

        if (addNotification) {
          addNotification({
            type: 'gdpr:exported',
            category: 'security',
            title: 'Health Data Exported',
            message: 'Your personal healthcare records archive was exported.',
            link: '/privacy-data',
            actionLabel: 'View Privacy',
          });
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to generate GDPR data export'));
    } finally {
      setDownloading(false);
    }
  };

  const handleUpdateConsent = async () => {
    setError(null);
    setConsentUpdating(true);
    try {
      const res = await usersApi.updateConsent('2.0');
      if (res.success) {
        setConsentSuccess(true);
        refreshProfile();

        if (addNotification) {
          addNotification({
            type: 'profile:consent_updated',
            category: 'profile',
            title: 'Terms Consent Updated',
            message: 'Consent recorded for terms and privacy version 2.0.',
            link: '/privacy-data',
            actionLabel: 'View Privacy',
          });
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update consent'));
    } finally {
      setConsentUpdating(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Panel */}
      <div className="hero-enter bg-white rounded-2xl p-6 sm:p-8 border border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            Privacy &amp; data rights
          </h1>
          <p className="text-sm text-neutral-text-secondary">
            Download your GDPR Article 20 healthcare archive and manage terms consent versioning
          </p>
        </div>

        <Link
          to="/privacy"
          className="group h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 self-start sm:self-center shrink-0 transition-colors duration-150"
        >
          <span>Read privacy policy</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.5}
          />
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      <div className="hero-enter hero-enter-delay-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* GDPR Export Card */}
        <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-xl bg-brand-primary-light text-brand-primary flex items-center justify-center">
              <Download className="w-5 h-5" strokeWidth={1.5} />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-neutral-text-primary">
                Export personal data archive
              </h2>
              <p className="text-xs sm:text-sm text-neutral-text-secondary leading-6">
                Download a structured JSON file containing your profile, family dependents,
                appointment records, reviews, waitlist entries, and security logs.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border text-xs space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-neutral-text-secondary">Format</span>
                <span className="font-mono font-medium text-neutral-text-primary">
                  JSON (UTF-8)
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-neutral-text-secondary">Framework</span>
                <span className="font-medium text-neutral-text-primary">
                  GDPR Article 20 · HIPAA aligned
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportData}
            disabled={downloading}
            className="w-full h-10 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>{downloading ? 'Preparing archive...' : 'Download JSON export'}</span>
          </button>
        </div>

        {/* Consent & Terms Versioning Card */}
        <div className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-neutral-text-primary">
                Consent versioning &amp; agreement
              </h2>
              <p className="text-xs sm:text-sm text-neutral-text-secondary leading-6">
                Review the policy version accepted on your account and re-confirm updated terms.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border text-xs space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-neutral-text-secondary">Accepted terms</span>
                <span className="font-mono font-semibold text-neutral-text-primary tabular-nums">
                  Version {user?.acceptedTermsVersion || '1.0'}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-neutral-text-secondary">Recorded date</span>
                <span className="font-medium text-neutral-text-primary tabular-nums">
                  {user?.acceptedTermsAt
                    ? format(new Date(user.acceptedTermsAt), 'dd MMM yyyy')
                    : 'On registration'}
                </span>
              </div>
            </div>

            {consentSuccess && (
              <div className="animate-fadeIn p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={1.5} />
                <span>Consent recorded for policy version 2.0</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleUpdateConsent}
            disabled={consentUpdating}
            className="w-full h-10 px-5 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-neutral-text-primary hover:text-brand-primary font-medium text-sm transition-colors duration-150 cursor-pointer disabled:opacity-50"
          >
            {consentUpdating ? 'Updating consent...' : 'Re-confirm terms & privacy'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PrivacyDataPage;
