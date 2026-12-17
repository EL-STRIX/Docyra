import { Link } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';
import useSocket from '../../context/useSocket.js';
import { getCategoryMeta } from '../../utils/notificationMeta.js';
import NotificationIcon from './NotificationIcon.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useSocket() || { toasts: [], dismissToast: () => {} };

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const meta = getCategoryMeta(toast.category);
        return (
          <div
            key={toast.id}
            className="animate-fadeIn pointer-events-auto bg-white rounded-2xl p-4 shadow-[0_12px_32px_rgba(26,46,46,0.12)] border border-neutral-border flex items-start gap-3 transition-[border-color,box-shadow] duration-150 hover:border-brand-primary/40"
            role="alert"
          >
            <div className="w-9 h-9 rounded-xl bg-neutral-bg border border-neutral-border flex items-center justify-center shrink-0 mt-0.5">
              <NotificationIcon type={toast.type} category={toast.category} />
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                <span className="text-[11px] text-[#748282]">Just now</span>
              </div>

              <h4 className="text-xs font-semibold text-neutral-text-primary truncate">
                {toast.title}
              </h4>
              <p className="text-xs text-neutral-text-secondary leading-5 line-clamp-2">
                {toast.message}
              </p>

              {toast.link && (
                <div className="pt-1">
                  <Link
                    to={toast.link}
                    onClick={() => dismissToast(toast.id)}
                    className="group inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-primary-hover transition-colors duration-150"
                  >
                    <span>{toast.actionLabel || 'View details'}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-[#748282] hover:text-neutral-text-primary rounded-lg hover:bg-neutral-bg transition-colors duration-150 shrink-0 cursor-pointer"
              title="Dismiss"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;
