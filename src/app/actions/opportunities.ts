"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { makeSlug } from "@/lib/slug";
import { generateOpportunityCoverImage } from "@/lib/cover-banner";

const schema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters."),
  type: z.string().min(1, "Select a type."),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters."),
  body: z.string().trim().min(20, "Body must be at least 20 characters."),
  eligibility: z.string().trim().optional(),
  benefitsFunding: z.string().trim().optional(),
  requiredDocuments: z.string().trim().optional(),
  howToApply: z.string().trim().optional(),
  importantDates: z.string().trim().optional(),
  faqs: z.string().trim().optional(),
  organization: z.string().trim().min(2, "Organization is required."),
  officialUrl: z.string().trim().url("Enter a valid URL."),
  country: z.string().trim().optional(),
  region: z.string().min(1, "Select a region."),
  level: z.string().optional(),
  fundingType: z.string().min(1, "Select a funding type."),
  deadline: z.string().optional(),
  authorId: z.string().min(1, "Select an author."),
  salaryValue: z.coerce.number().int().min(0).optional(),
  salaryCurrency: z.string().trim().optional(),
  salaryUnit: z.string().trim().optional(),
  coverImage: z.string().trim().url().nullable(),
  isFeatured: z.coerce.boolean().optional(),
  status: z.enum(["draft", "published"]),
});

export type OpportunityFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

function parseFormData(formData: FormData) {
  return schema.safeParse({
    title: formData.get("title"),
    type: formData.get("type"),
    summary: formData.get("summary"),
    body: formData.get("body"),
    eligibility: formData.get("eligibility") || undefined,
    benefitsFunding: formData.get("benefitsFunding") || undefined,
    requiredDocuments: formData.get("requiredDocuments") || undefined,
    howToApply: formData.get("howToApply") || undefined,
    importantDates: formData.get("importantDates") || undefined,
    faqs: formData.get("faqs") || undefined,
    organization: formData.get("organization"),
    officialUrl: formData.get("officialUrl"),
    country: formData.get("country") || undefined,
    region: formData.get("region"),
    level: formData.get("level") || undefined,
    fundingType: formData.get("fundingType"),
    deadline: formData.get("deadline") || undefined,
    authorId: formData.get("authorId"),
    salaryValue: formData.get("salaryValue") || undefined,
    salaryCurrency: formData.get("salaryCurrency")
      ? String(formData.get("salaryCurrency")).trim().toUpperCase()
      : undefined,
    salaryUnit: formData.get("salaryUnit") || undefined,
    coverImage: formData.get("coverImage") || null,
    isFeatured: formData.get("isFeatured") === "on",
    status: formData.get("status") || "draft",
  });
}

async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
}

export async function createOpportunity(
  _prev: OpportunityFormState,
  formData: FormData,
): Promise<OpportunityFormState> {
  await requireAdmin();
  const parsed = parseFormData(formData);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { deadline, ...data } = parsed.data;
  const slug = makeSlug(data.title);

  const created = await prisma.opportunity.create({
    data: {
      ...data,
      slug,
      deadline: deadline ? new Date(deadline) : null,
      publishedAt: data.status === "published" ? new Date() : null,
      contentUpdatedAt: new Date(),
    },
  });

  if (created.status === "published" && !created.coverImage) {
    const image = await generateOpportunityCoverImage(created);
    if (image) await prisma.opportunity.update({ where: { id: created.id }, data: image });
  }

  revalidatePath("/");
  revalidatePath("/opportunities");
  redirect("/admin/opportunities");
}

export async function updateOpportunity(
  id: string,
  _prev: OpportunityFormState,
  formData: FormData,
): Promise<OpportunityFormState> {
  await requireAdmin();
  const parsed = parseFormData(formData);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { deadline, ...data } = parsed.data;
  const existing = await prisma.opportunity.findUnique({ where: { id } });
  if (!existing) return { status: "error", message: "Opportunity not found." };

  // Once a listing has been published, its slug is locked: changing the
  // title would silently 404 the already-indexed URL (see next.config.ts's
  // Gates Cambridge redirect, added after this happened in production).
  // A still-unpublished draft can still have its slug regenerated freely.
  const slug =
    existing.publishedAt || existing.title === data.title ? existing.slug : makeSlug(data.title);

  await prisma.opportunity.update({
    where: { id },
    data: {
      ...data,
      slug,
      deadline: deadline ? new Date(deadline) : null,
      publishedAt:
        data.status === "published" ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      contentUpdatedAt: new Date(),
    },
  });

  if (data.status === "published" && !data.coverImage) {
    const image = await generateOpportunityCoverImage({ ...data, slug });
    if (image) await prisma.opportunity.update({ where: { id }, data: image });
  }

  revalidatePath("/");
  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${data.type}/${slug}`);
  redirect("/admin/opportunities");
}

export async function deleteOpportunity(id: string) {
  await requireAdmin();
  await prisma.opportunity.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/opportunities");
  revalidatePath("/admin/opportunities");
}
