import { AlertCircle, RotateCw } from 'lucide-react';

export function FetchErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center space-y-4 max-w-md mx-auto">
      <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
        <AlertCircle className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-neutral-text-primary">{title}</h3>
        <p className="text-xs sm:text-sm text-neutral-text-secondary">
          {message || 'The server took too long to respond or encountered an error.'}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="h-9 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}

export default FetchErrorState;
