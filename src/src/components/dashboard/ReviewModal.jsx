import { useState } from "react";
import { FaStar, FaTimes } from "react-icons/fa";
import { submitReview } from "../../services/reviewsService";
import { useToast } from "../common/Toast";

function ReviewModal({ open, onClose, skillId, revieweeId, revieweeName, skillTitle, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();

    if (rating === 0) {
      toast.warning("Please select a star rating before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const { account } = await import("../../services/appwrite");
      const authUser = await account.get();

      await submitReview({
        skillId,
        revieweeId,
        reviewerId: authUser.$id,
        rating,
        comment,
      });

      toast.success("Thanks for sharing your feedback!", { title: "Review submitted" });
      setRating(0);
      setComment("");
      onSubmitted?.();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Leave a Review</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              How was your experience with {revieweeName || "this tutor"}
              {skillTitle ? ` for "${skillTitle}"` : ""}?
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5 flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                className="text-4xl transition-transform hover:scale-110"
              >
                <FaStar
                  className={
                    star <= (hoverRating || rating)
                      ? "text-amber-400"
                      : "text-slate-200 dark:text-slate-600"
                  }
                />
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional: share details about your experience..."
            className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
          />

          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-3 font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700/60"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-xl bg-emerald-500 py-3 font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
