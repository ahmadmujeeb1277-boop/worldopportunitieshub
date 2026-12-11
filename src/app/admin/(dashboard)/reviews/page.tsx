import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { StarRating } from "@/components/star-rating";
import { ReviewActions } from "@/components/admin/review-actions";
import { approveReview, rejectReview } from "@/app/actions/reviews";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const pending = await prisma.review.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "asc" },
    include: { opportunity: { select: { title: true, type: true, slug: true } } },
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-card-foreground">Reviews</h1>
      <p className="mt-1 text-sm text-muted-foreground">{pending.length} pending</p>

      <div className="mt-6 space-y-4">
        {pending.map((review) => (
          <div key={review.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-card-foreground">{review.reviewerName}</p>
                <p className="text-xs text-muted-foreground">
                  On{" "}
                  <Link
                    href={`/opportunities/${review.opportunity.type}/${review.opportunity.slug}`}
                    target="_blank"
                    className="underline"
                  >
                    {review.opportunity.title}
                  </Link>{" "}
                  &middot; {formatDate(review.createdAt)}
                </p>
              </div>
              <StarRating value={review.rating} size={16} />
            </div>
            <p className="mt-3 text-sm text-card-foreground">{review.comment}</p>
            <div className="mt-4">
              <ReviewActions
                onApprove={approveReview.bind(null, review.id)}
                onReject={rejectReview.bind(null, review.id)}
              />
            </div>
          </div>
        ))}
        {pending.length === 0 && (
          <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No pending reviews.
          </p>
        )}
      </div>
    </div>
  );
}
