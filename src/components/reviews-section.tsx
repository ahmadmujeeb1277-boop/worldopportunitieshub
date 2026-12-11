import { ChatCircleText } from "@phosphor-icons/react/dist/ssr";
import type { TypeTheme } from "@/lib/type-theme";
import { formatDate } from "@/lib/format";
import { StarRating } from "@/components/star-rating";
import { ReviewForm } from "@/components/review-form";

interface PublicReview {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export function ReviewsSection({
  opportunityId,
  avgRating,
  reviewCount,
  reviews,
  theme,
}: {
  opportunityId: string;
  avgRating: number | null;
  reviewCount: number;
  reviews: PublicReview[];
  theme: TypeTheme;
}) {
  return (
    <section id="reviews" className="mt-12 scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className={`h-1.5 w-8 shrink-0 rounded-full ${theme.rule}`} aria-hidden="true" />
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconWrap}`}>
          <ChatCircleText size={20} weight="bold" aria-hidden="true" />
        </span>
        <h2 className="font-display text-2xl font-bold text-card-foreground sm:text-3xl">
          Reviews
        </h2>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <StarRating value={avgRating ?? 0} size={20} />
        <span className="text-sm font-medium text-card-foreground">
          {reviewCount > 0
            ? `${(avgRating ?? 0).toFixed(1)} out of 5 (${reviewCount} review${reviewCount === 1 ? "" : "s"})`
            : "No reviews yet — be the first to share your experience."}
        </span>
      </div>

      {reviews.length > 0 && (
        <ul className="mt-6 space-y-5">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-card-foreground">{review.reviewerName}</span>
                <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
              </div>
              <div className="mt-1.5">
                <StarRating value={review.rating} size={14} />
              </div>
              <p className="mt-3 text-sm text-card-foreground">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h3 className="font-display text-lg font-semibold text-card-foreground">
          Share your experience
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Reviews are checked by our team before they appear publicly.
        </p>
        <div className="mt-4">
          <ReviewForm opportunityId={opportunityId} />
        </div>
      </div>
    </section>
  );
}
