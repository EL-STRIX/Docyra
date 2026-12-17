import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Logo from '../common/Logo.jsx';

export function Footer() {
  return (
    <footer className="bg-brand-primary text-white pt-10 pb-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-white/10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-3">
            <Logo isLight className="text-white" />
            <p className="text-sm text-teal-100/85 leading-6 max-w-sm">
              Verified partner clinics and real-time slot booking with atomic double-booking protection.
            </p>
          </div>

          {/* Discovery */}
          <div className="space-y-3">
            <h4 className="text-xs font-medium text-teal-200/80">
              Discovery
            </h4>
            <ul className="space-y-2 text-sm text-teal-100/90">
              <li>
                <Link to="/clinics" className="hover:text-white transition-colors duration-150">
                  Partner clinics
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-white transition-colors duration-150">
                  Find doctors
                </Link>
              </li>
              <li>
                <Link to="/specializations" className="hover:text-white transition-colors duration-150">
                  Specializations
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition-colors duration-150">
                  Health articles
                </Link>
              </li>
            </ul>
          </div>

          {/* For Practitioners */}
          <div className="space-y-3">
            <h4 className="text-xs font-medium text-teal-200/80">
              For practitioners
            </h4>
            <ul className="space-y-2 text-sm text-teal-100/90">
              <li>
                <Link
                  to="/doctors/apply"
                  className="hover:text-white transition-colors duration-150 inline-flex items-center gap-1"
                >
                  <span>Doctor application</span>
                  <ArrowUpRight className="w-4 h-4 text-teal-200/80" strokeWidth={1.5} />
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors duration-150">
                  Clinic onboarding
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-medium text-teal-200/80">
              Trust &amp; legal
            </h4>
            <ul className="space-y-2 text-sm text-teal-100/90">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors duration-150">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors duration-150">
                  Terms of service
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors duration-150">
                  About Docyra
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors duration-150">
                  Contact support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-teal-100/75 tabular-nums">
          <span>&copy; {new Date().getFullYear()} Docyra Healthcare Platform</span>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Scheduling network: Active
            </span>
            <span>Currency: INR (₹)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
