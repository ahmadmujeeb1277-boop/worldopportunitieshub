"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
}

async function recalculateRating(opportunityId: string) {
  const agg = await prisma.review.aggregate({
    where: { opportunityId, status: "approved" },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await prisma.opportunity.update({
    where: { id: opportunityId },
    data: { avgRating: agg._avg.rating, reviewCount: agg._count._all },
  });
}

export async function approveReview(id: string) {
  await requireAdmin();
  const review = await prisma.review.update({
    where: { id },
    data: { status: "approved" },
    include: { opportunity: { select: { type: true, slug: true } } },
  });
  await recalculateRating(review.opportunityId);
  revalidatePath("/admin/reviews");
  revalidatePath(`/opportunities/${review.opportunity.type}/${review.opportunity.slug}`);
  revalidatePath("/opportunities");
  revalidatePath("/");
}

export async function rejectReview(id: string) {
  await requireAdmin();
  await prisma.review.update({ where: { id }, data: { status: "rejected" } });
  revalidatePath("/admin/reviews");
}
