import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  opportunityId: z.string().min(1),
  reviewerName: z.string().trim().min(2, "Enter your name.").max(100, "Name is too long."),
  reviewerEmail: z.string().trim().email("Enter a valid email address."),
  rating: z.coerce.number().int().min(1, "Pick a star rating.").max(5),
  comment: z.string().trim().min(10, "Comment must be at least 10 characters.").max(2000, "Comment is too long."),
  // Honeypot: a field real visitors never see or fill in (hidden via CSS in
  // the form). A bot filling in every field trips this.
  website: z.string().optional(),
});

const DUPLICATE_WINDOW_HOURS = 24;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 },
    );
  }

  const { opportunityId, reviewerName, reviewerEmail, rating, comment, website } = parsed.data;

  // Pretend success so a bot doesn't learn the honeypot gave it away.
  if (website) {
    return NextResponse.json({ ok: true });
  }

  const opportunity = await prisma.opportunity.findUnique({
    where: { id: opportunityId },
    select: { id: true },
  });
  if (!opportunity) {
    return NextResponse.json({ error: "Opportunity not found." }, { status: 404 });
  }

  const recentDuplicate = await prisma.review.findFirst({
    where: {
      opportunityId,
      reviewerEmail,
      createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_HOURS * 60 * 60 * 1000) },
    },
  });
  if (recentDuplicate) {
    return NextResponse.json(
      { error: "You've already submitted a review for this recently — thanks for your patience while we review it." },
      { status: 429 },
    );
  }

  await prisma.review.create({
    data: { opportunityId, reviewerName, reviewerEmail, rating, comment, status: "pending" },
  });

  return NextResponse.json({ ok: true });
}
