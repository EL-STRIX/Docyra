import { format } from 'date-fns';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';

export function AppointmentReviewSection({
  existingReview,
  rating,
  onRatingChange,
  comment,
  onCommentChange,
  reviewError,
  submittingReview,
  onSubmit,
}) {
  return (
    <div id="review" className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-neutral-border pb-3">
        <h2 className="text-base font-semibold text-neutral-text-primary">
          {existingReview ? 'Your verified review' : 'Leave a review'}
        </h2>
        {existingReview && (
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            Review published
          </span>
        )}
      </div>

      {existingReview ? (
        <div className="p-5 rounded-xl bg-neutral-bg border border-neutral-border space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= (existingReview.rating || 5)
                      ? 'fill-brand-accent text-brand-accent'
                      : 'text-neutral-border'
                  }`}
                  strokeWidth={1.5}
                />
              ))}
              <span className="font-semibold text-neutral-text-primary ml-1 tabular-nums">
                {existingReview.rating}/5
              </span>
            </div>

            <span className="text-[#748282] text-xs tabular-nums">
              {existingReview.createdAt
                ? format(new Date(existingReview.createdAt), 'dd MMM yyyy')
                : 'Verified review'}
            </span>
          </div>

          <p className="text-sm text-neutral-text-primary leading-6 bg-white p-3.5 rounded-lg border border-neutral-border">
            {existingReview.comment}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-neutral-text-secondary">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={1.5} />
            <span>Verified feedback recorded. One review is allowed per completed visit.</span>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-text-primary block">Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onRatingChange(s)}
                  aria-label={`Rate ${s} stars`}
                  className="p-1 rounded-md hover:bg-neutral-bg transition-[background-color,transform] duration-150 active:scale-95 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      s <= rating ? 'fill-brand-accent text-brand-accent' : 'text-neutral-border'
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
              <span className="text-xs font-semibold text-neutral-text-primary ml-2 tabular-nums">
                {rating}/5
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-text-primary block">
              Your feedback
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => onCommentChange(e.target.value)}
              placeholder="Share your experience with the consultation, punctuality, and care"
              className="w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary bg-white"
            />
          </div>

          {reviewError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{reviewError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submittingReview}
            className="h-10 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-semibold text-sm transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {submittingReview ? 'Submitting...' : 'Submit review'}
          </button>
        </form>
      )}
    </div>
  );
}

export default AppointmentReviewSection;
